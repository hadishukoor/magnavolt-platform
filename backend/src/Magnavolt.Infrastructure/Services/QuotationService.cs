using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Quotations;
using Magnavolt.Application.ServiceRequests;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class QuotationService : IQuotationService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;
    private readonly INotificationService _notificationService;

    public QuotationService(
        MagnavoltDbContext dbContext,
        ICurrentUserService currentUserService,
        INotificationService notificationService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
        _notificationService = notificationService;
    }

    public async Task<Result<QuotationDto>> CreateAsync(CreateQuotationDto request, CancellationToken cancellationToken = default)
    {
        if (request.ServiceRequestId <= 0)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.ServiceRequestRequired", "Every quotation must be linked to a valid Service Request."));
        }

        var validationResult = await ValidateItemsAsync(request.Items, cancellationToken);
        if (validationResult.IsFailure)
        {
            return Result.Failure<QuotationDto>(validationResult.Error);
        }

        var serviceRequest = await _dbContext.ServiceRequests
            .Include(sr => sr.Customer)
                .ThenInclude(c => c.Company)
            .Include(sr => sr.Equipment)
            .Include(sr => sr.AssignedStaffMember)
            .FirstOrDefaultAsync(sr => sr.Id == request.ServiceRequestId, cancellationToken);

        if (serviceRequest is null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.ServiceRequestNotFound", $"Service Request with ID {request.ServiceRequestId} was not found."));
        }

        // Tenancy / IDOR check for Technician role
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAssigned = serviceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                          || (serviceRequest.AssignedStaffMember != null && serviceRequest.AssignedStaffMember.UserId == _currentUserService.UserId);
            if (!isAssigned)
            {
                return Result.Failure<QuotationDto>(new Error("Auth.Forbidden", "You are not authorized to create a quotation for this service request."));
            }
        }

        if (serviceRequest.Status == ServiceRequestStatus.Completed)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidServiceRequestStatus", "Quotations cannot be generated for completed service requests."));
        }

        // DUPLICATE QUOTATION PROTECTION: Enforce 1 active quotation per Service Request
        var existingActiveQuotation = await _dbContext.Quotations
            .AsNoTracking()
            .FirstOrDefaultAsync(q => q.ServiceRequestId == serviceRequest.Id && q.Status != QuotationStatus.Rejected && q.ParentQuotationId == null, cancellationToken);

        if (existingActiveQuotation != null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.AlreadyExists", $"A quotation ({existingActiveQuotation.QuotationNumber}) already exists for this service request."));
        }

        var preparedByStaffId = request.PreparedByStaffId ?? _currentUserService.StaffMemberId;

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken)
            ?? await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(cancellationToken);

        var (grossSubtotal, items) = ProcessItems(request.Items);
        var discountAmount = Math.Max(0.00m, request.DiscountAmountAed);

        if (discountAmount > grossSubtotal)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidDiscount", "Discount amount cannot exceed the total items subtotal."));
        }

        var taxableSubtotal = grossSubtotal - discountAmount;
        var vatRate = request.VatRate ?? primaryCompany?.DefaultVatRate ?? 5.00m;

        if (vatRate < 0 || vatRate > 100)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidVatRate", "VAT rate must be between 0% and 100%."));
        }

        var isVatApplied = request.IsVatApplied;
        var vatAmount = isVatApplied ? Math.Round(taxableSubtotal * (vatRate / 100.00m), 2, MidpointRounding.AwayFromZero) : 0.00m;
        var grandTotal = taxableSubtotal + vatAmount;

        var currentYear = DateTime.UtcNow.Year;
        var countThisYear = await _dbContext.Quotations
            .CountAsync(q => q.CreatedAt.Year == currentYear && q.ParentQuotationId == null, cancellationToken);

        var quotationNumber = $"QT-{currentYear}-{(countThisYear + 1):D4}";
        var validityDays = request.ValidityDays > 0 ? request.ValidityDays : 30;

        var scopeSummary = !string.IsNullOrWhiteSpace(request.ScopeSummary)
            ? request.ScopeSummary
            : (!string.IsNullOrWhiteSpace(serviceRequest.RecommendedScope) || !string.IsNullOrWhiteSpace(serviceRequest.DiagnosticFindings)
                ? $"Recommended Scope: {serviceRequest.RecommendedScope ?? "N/A"}\nDiagnostic Findings: {serviceRequest.DiagnosticFindings ?? "N/A"}"
                : serviceRequest.ProblemDescription);

        // Derive Authorized Signatory Snapshot from Company Settings
        string? signatoryName = null;
        string? signatoryDesignation = null;
        if (primaryCompany != null)
        {
            var isManagerSignatory = string.Equals(primaryCompany.DocumentSignatory, "Manager", StringComparison.OrdinalIgnoreCase);
            if (isManagerSignatory && !string.IsNullOrWhiteSpace(primaryCompany.ManagerName))
            {
                signatoryName = primaryCompany.ManagerName;
                signatoryDesignation = primaryCompany.ManagerDesignation;
            }
            else
            {
                signatoryName = primaryCompany.OwnerName;
                signatoryDesignation = primaryCompany.OwnerDesignation;
            }
        }

        var customerNameSnap = serviceRequest.ContactPerson ?? (serviceRequest.Customer != null ? $"{serviceRequest.Customer.FirstName} {serviceRequest.Customer.LastName}".Trim() : serviceRequest.BusinessName);
        var companyNameSnap = serviceRequest.BusinessName ?? serviceRequest.Customer?.Company?.CompanyName;
        var phoneSnap = serviceRequest.CustomerPhone ?? serviceRequest.Customer?.Phone;
        var addressSnap = serviceRequest.ServiceAddress ?? serviceRequest.Customer?.Company?.Address;
        var equipSnap = serviceRequest.Equipment != null 
            ? $"{serviceRequest.Equipment.Brand} {serviceRequest.Equipment.Model} ({serviceRequest.Equipment.SerialNumber})".Trim() 
            : (!string.IsNullOrWhiteSpace(serviceRequest.EquipmentType) ? $"{serviceRequest.EquipmentType} {serviceRequest.EquipmentModel}".Trim() : null);
        var techSnap = serviceRequest.AssignedStaffMember?.StaffName;

        var quotation = new Quotation
        {
            QuotationNumber = quotationNumber,
            ParentQuotationId = null,
            ServiceRequestId = serviceRequest.Id,
            Subtotal = grossSubtotal,
            DiscountAmount = discountAmount,
            TaxableSubtotal = taxableSubtotal,
            IsVatApplied = isVatApplied,
            VatRate = vatRate,
            VatAmount = vatAmount,
            GrandTotal = grandTotal,
            CurrencyCode = primaryCompany?.DefaultCurrency ?? "AED",
            Status = QuotationStatus.Draft,
            PaymentTerms = !string.IsNullOrWhiteSpace(request.PaymentTerms) ? request.PaymentTerms : (primaryCompany?.DefaultPaymentTerms ?? "Net 30 Days"),
            WarrantyDuration = request.WarrantyDuration.HasValue && request.WarrantyDuration.Value > 0 ? request.WarrantyDuration.Value : (primaryCompany?.DefaultWarrantyDuration ?? 90),
            WarrantyUnit = !string.IsNullOrWhiteSpace(request.WarrantyUnit) ? request.WarrantyUnit : (primaryCompany?.DefaultWarrantyUnit ?? "Days"),
            WarrantyDescription = !string.IsNullOrWhiteSpace(request.WarrantyDescription) ? request.WarrantyDescription : (primaryCompany?.DefaultWarrantyDescription ?? "Commercial warranty on OEM spare parts & workmanship"),
            ScopeSummary = scopeSummary,
            Notes = request.Notes,
            
            // Dynamic Actor & Signatory Tracking
            CreatedByUserId = _currentUserService.UserId ?? 1,
            CreatedByName = _currentUserService.Username ?? "Administrator",
            SignatoryName = signatoryName,
            SignatoryDesignation = signatoryDesignation,

            // Permanent Service Request Data Snapshot
            CustomerNameSnapshot = customerNameSnap,
            CompanyNameSnapshot = companyNameSnap,
            PhoneSnapshot = phoneSnap,
            ServiceAddressSnapshot = addressSnap,
            EquipmentSummarySnapshot = equipSnap,
            TechnicianNameSnapshot = techSnap,
            DiagnosticFindingsSnapshot = serviceRequest.DiagnosticFindings,
            RecommendedScopeSnapshot = serviceRequest.RecommendedScope,

            PreparedByStaffId = preparedByStaffId,
            ReviewedByStaffId = request.ReviewedByStaffId,
            ApprovedByStaffId = request.ApprovedByStaffId,
            Items = items,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.Quotations.Add(quotation);

        if (serviceRequest.Status == ServiceRequestStatus.PendingReview || serviceRequest.Status == ServiceRequestStatus.InspectionRequired)
        {
            serviceRequest.Status = ServiceRequestStatus.Quoted;
            serviceRequest.UpdatedAt = DateTime.UtcNow;
        }

        // Audit Trail
        var auditLog = new AuditLog
        {
            EntityName = "Quotation",
            EntityId = quotation.Id,
            Action = $"Quotation {quotationNumber} created for Service Request {serviceRequest.ReferenceCode} ({companyNameSnap ?? "Commercial Customer"}) with total AED {grandTotal:F2} by {_currentUserService.Username ?? "Administrator"}.",
            PerformedByUserId = _currentUserService.UserId ?? 1,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        // Persistent Notification for Assigned Technician
        if (serviceRequest.AssignedStaffMember?.UserId.HasValue == true)
        {
            await _notificationService.CreateNotificationForUserAsync(
                serviceRequest.AssignedStaffMember.UserId.Value,
                "QuotationCreated",
                "📄 Quotation Created",
                $"Quotation {quotationNumber} (AED {grandTotal:F2}) has been created for your assigned service request {serviceRequest.ReferenceCode}.",
                "Quotation",
                quotation.Id,
                cancellationToken);
        }

        return Result.Success(MapToDto(quotation, serviceRequest, serviceRequest.Customer, serviceRequest.Customer?.Company, validityDays, quotation.Notes, revisionNumber: 0));
    }

    public async Task<Result<QuotationDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var quotation = await _dbContext.Quotations
            .AsNoTracking()
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Equipment)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(q => q.PreparedByStaff)
            .Include(q => q.ReviewedByStaff)
            .Include(q => q.ApprovedByStaff)
            .Include(q => q.Items)
            .FirstOrDefaultAsync(q => q.Id == id, cancellationToken);

        if (quotation is null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.NotFound", $"Quotation with ID {id} was not found."));
        }

        // Tenancy / IDOR check for Technician role
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAuthorized = (quotation.ServiceRequest != null && (quotation.ServiceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId || (quotation.ServiceRequest.AssignedStaffMember != null && quotation.ServiceRequest.AssignedStaffMember.UserId == _currentUserService.UserId)))
                            || quotation.PreparedByStaffId == _currentUserService.StaffMemberId;
            if (!isAuthorized)
            {
                return Result.Failure<QuotationDto>(new Error("Auth.Forbidden", "You are not authorized to view this quotation."));
            }
        }

        var revisionNumber = CalculateRevisionNumber(quotation);
        return Result.Success(MapToDto(quotation, quotation.ServiceRequest, quotation.ServiceRequest?.Customer, quotation.ServiceRequest?.Customer?.Company, validityDays: 30, notes: quotation.Notes, revisionNumber));
    }

    public async Task<Result<IReadOnlyList<QuotationDto>>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        IQueryable<Quotation> query = _dbContext.Quotations
            .AsNoTracking()
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Equipment)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(q => q.PreparedByStaff)
            .Include(q => q.ReviewedByStaff)
            .Include(q => q.ApprovedByStaff)
            .Include(q => q.Items);

        // Tenancy filtering for Technician role
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var techStaffId = _currentUserService.StaffMemberId;
            var techUserId = _currentUserService.UserId;
            query = query.Where(q => (techStaffId != null && q.ServiceRequest != null && q.ServiceRequest.AssignedStaffMemberId == techStaffId)
                                  || (techUserId != null && q.ServiceRequest != null && q.ServiceRequest.AssignedStaffMember != null && q.ServiceRequest.AssignedStaffMember.UserId == techUserId)
                                  || (techStaffId != null && q.PreparedByStaffId == techStaffId));
        }

        var quotations = await query
            .OrderByDescending(q => q.CreatedAt)
            .ToListAsync(cancellationToken);

        var dtos = quotations.Select(q =>
        {
            var revNum = CalculateRevisionNumber(q);
            return MapToDto(q, q.ServiceRequest, q.ServiceRequest?.Customer, q.ServiceRequest?.Customer?.Company, validityDays: 30, notes: q.Notes, revNum);
        }).ToList();

        return Result.Success<IReadOnlyList<QuotationDto>>(dtos);
    }

    public async Task<Result<QuotationDto>> UpdateStatusAsync(long id, UpdateQuotationStatusDto request, CancellationToken cancellationToken = default)
    {
        var quotation = await _dbContext.Quotations
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Equipment)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(q => q.PreparedByStaff)
            .Include(q => q.ReviewedByStaff)
            .Include(q => q.ApprovedByStaff)
            .Include(q => q.Items)
            .FirstOrDefaultAsync(q => q.Id == id, cancellationToken);

        if (quotation is null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.NotFound", $"Quotation with ID {id} was not found."));
        }

        // Tenancy / IDOR check for Technician role
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAuthorized = (quotation.ServiceRequest != null && (quotation.ServiceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId || (quotation.ServiceRequest.AssignedStaffMember != null && quotation.ServiceRequest.AssignedStaffMember.UserId == _currentUserService.UserId)))
                            || quotation.PreparedByStaffId == _currentUserService.StaffMemberId;
            if (!isAuthorized)
            {
                return Result.Failure<QuotationDto>(new Error("Auth.Forbidden", "You are not authorized to update this quotation."));
            }
        }

        var isInvoiced = await _dbContext.Invoices.AnyAsync(i => i.QuotationId == quotation.Id, cancellationToken);
        if (isInvoiced)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.Locked", "This quotation has already been invoiced and is permanently locked."));
        }

        var oldStatus = quotation.Status;
        quotation.Status = request.Status;
        quotation.UpdatedAt = DateTime.UtcNow;

        if (request.Status == QuotationStatus.Approved)
        {
            quotation.ApprovedByUserId = _currentUserService.UserId ?? 1;
            quotation.ApprovedByName = _currentUserService.Username ?? "Administrator";
            quotation.ApprovedAt = DateTime.UtcNow;

            // Step 3 Cascade: When Quotation is Approved, transition parent ServiceRequest to InProgress
            if (quotation.ServiceRequest != null)
            {
                quotation.ServiceRequest.Status = ServiceRequestStatus.InProgress;
                quotation.ServiceRequest.UpdatedAt = DateTime.UtcNow;

                var auditLogSr = new AuditLog
                {
                    EntityName = "ServiceRequest",
                    EntityId = quotation.ServiceRequest.Id,
                    Action = $"Quotation {quotation.QuotationNumber} was approved. Parent Service Request {quotation.ServiceRequest.ReferenceCode} status transitioned to InProgress.",
                    PerformedByUserId = _currentUserService.UserId ?? 1,
                    CreatedAt = DateTime.UtcNow
                };
                _dbContext.AuditLogs.Add(auditLogSr);
            }

            // Notify assigned technician of Quotation Approval
            if (quotation.ServiceRequest?.AssignedStaffMember?.UserId.HasValue == true)
            {
                await _notificationService.CreateNotificationForUserAsync(
                    quotation.ServiceRequest.AssignedStaffMember.UserId.Value,
                    "QuotationApproved",
                    "📄 Quotation Approved",
                    $"The customer approved quotation {quotation.QuotationNumber} for {quotation.ServiceRequest.ReferenceCode}.",
                    "Quotation",
                    quotation.Id,
                    cancellationToken);
            }
        }

        var auditLog = new AuditLog
        {
            EntityName = "Quotation",
            EntityId = quotation.Id,
            Action = $"Quotation {quotation.QuotationNumber} status changed from {oldStatus} to {request.Status} by {_currentUserService.Username ?? "Administrator"}.",
            PerformedByUserId = _currentUserService.UserId ?? 1,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        var revNum = CalculateRevisionNumber(quotation);
        return Result.Success(MapToDto(quotation, quotation.ServiceRequest, quotation.ServiceRequest?.Customer, quotation.ServiceRequest?.Customer?.Company, validityDays: 30, notes: quotation.Notes, revNum));
    }

    public async Task<Result<QuotationDto>> ReviseAsync(long id, CreateQuotationDto request, CancellationToken cancellationToken = default)
    {
        var originalQuotation = await _dbContext.Quotations
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Equipment)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(q => q.PreparedByStaff)
            .Include(q => q.ReviewedByStaff)
            .Include(q => q.ApprovedByStaff)
            .FirstOrDefaultAsync(q => q.Id == id, cancellationToken);

        if (originalQuotation is null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.NotFound", $"Quotation with ID {id} was not found."));
        }

        // Tenancy / IDOR check for Technician role
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAuthorized = (originalQuotation.ServiceRequest != null && (originalQuotation.ServiceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId || (originalQuotation.ServiceRequest.AssignedStaffMember != null && originalQuotation.ServiceRequest.AssignedStaffMember.UserId == _currentUserService.UserId)))
                            || originalQuotation.PreparedByStaffId == _currentUserService.StaffMemberId;
            if (!isAuthorized)
            {
                return Result.Failure<QuotationDto>(new Error("Auth.Forbidden", "You are not authorized to revise this quotation."));
            }
        }

        var linkedInvoices = await _dbContext.Invoices
            .Include(i => i.Items)
            .Where(i => i.QuotationId == originalQuotation.Id)
            .ToListAsync(cancellationToken);

        var hasIssuedOrPaidInvoice = linkedInvoices.Any(i => i.Status == InvoiceStatus.Issued || i.Status == InvoiceStatus.Paid || i.Status == InvoiceStatus.PartiallyPaid || i.FinalizedAt != null);
        if (hasIssuedOrPaidInvoice)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.Locked", "This quotation is linked to an issued or finalized tax invoice and cannot be modified or revised."));
        }

        var draftInvoice = linkedInvoices.FirstOrDefault(i => i.Status == InvoiceStatus.Draft && i.FinalizedAt == null);

        var rootId = originalQuotation.ParentQuotationId ?? originalQuotation.Id;
        var hasNewerRevision = await _dbContext.Quotations
            .AnyAsync(q => (q.ParentQuotationId == rootId || q.ParentQuotationId == originalQuotation.Id) && q.Id > originalQuotation.Id, cancellationToken);

        if (hasNewerRevision || originalQuotation.Status == QuotationStatus.Revised)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.NotLatestRevision", "Only the latest revision in a quotation chain can be revised."));
        }

        var validationResult = await ValidateItemsAsync(request.Items, cancellationToken);
        if (validationResult.IsFailure)
        {
            return Result.Failure<QuotationDto>(validationResult.Error);
        }

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken)
            ?? await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(cancellationToken);

        var (grossSubtotal, items) = ProcessItems(request.Items);
        var discountAmount = Math.Max(0.00m, request.DiscountAmountAed);
        if (discountAmount > grossSubtotal)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidDiscount", "Discount amount cannot exceed items subtotal."));
        }

        var taxableSubtotal = grossSubtotal - discountAmount;
        var vatRate = request.VatRate ?? originalQuotation.VatRate;
        if (vatRate < 0 || vatRate > 100)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidVatRate", "VAT rate must be between 0% and 100%."));
        }

        var isVatApplied = request.IsVatApplied;
        var vatAmount = isVatApplied ? Math.Round(taxableSubtotal * (vatRate / 100.00m), 2, MidpointRounding.AwayFromZero) : 0.00m;
        var grandTotal = taxableSubtotal + vatAmount;

        var currentRevisionNumber = CalculateRevisionNumber(originalQuotation);
        var nextRevisionNumber = currentRevisionNumber + 1;
        var baseNumber = originalQuotation.QuotationNumber.Split("-R")[0];
        var revisionQuotationNumber = $"{baseNumber}-R{nextRevisionNumber}";
        var validityDays = request.ValidityDays > 0 ? request.ValidityDays : 30;

        originalQuotation.Status = QuotationStatus.Revised;
        originalQuotation.UpdatedAt = DateTime.UtcNow;

        var revisedQuotation = new Quotation
        {
            QuotationNumber = revisionQuotationNumber,
            ParentQuotationId = originalQuotation.Id,
            ServiceRequestId = originalQuotation.ServiceRequestId,
            Subtotal = grossSubtotal,
            DiscountAmount = discountAmount,
            TaxableSubtotal = taxableSubtotal,
            IsVatApplied = isVatApplied,
            VatRate = vatRate,
            VatAmount = vatAmount,
            GrandTotal = grandTotal,
            CurrencyCode = primaryCompany?.DefaultCurrency ?? "AED",
            Status = QuotationStatus.Draft,
            PaymentTerms = request.PaymentTerms ?? originalQuotation.PaymentTerms,
            WarrantyDuration = request.WarrantyDuration ?? originalQuotation.WarrantyDuration,
            WarrantyUnit = request.WarrantyUnit ?? originalQuotation.WarrantyUnit,
            WarrantyDescription = request.WarrantyDescription ?? originalQuotation.WarrantyDescription,
            ScopeSummary = request.ScopeSummary ?? originalQuotation.ScopeSummary,
            Notes = request.Notes ?? originalQuotation.Notes,
            ValidUntil = DateTime.UtcNow.AddDays(validityDays),
            
            CreatedByUserId = _currentUserService.UserId ?? 1,
            CreatedByName = _currentUserService.Username ?? "Administrator",
            SignatoryName = originalQuotation.SignatoryName,
            SignatoryDesignation = originalQuotation.SignatoryDesignation,

            CustomerNameSnapshot = originalQuotation.CustomerNameSnapshot,
            CompanyNameSnapshot = originalQuotation.CompanyNameSnapshot,
            PhoneSnapshot = originalQuotation.PhoneSnapshot,
            ServiceAddressSnapshot = originalQuotation.ServiceAddressSnapshot,
            EquipmentSummarySnapshot = originalQuotation.EquipmentSummarySnapshot,
            TechnicianNameSnapshot = originalQuotation.TechnicianNameSnapshot,
            DiagnosticFindingsSnapshot = originalQuotation.DiagnosticFindingsSnapshot,
            RecommendedScopeSnapshot = originalQuotation.RecommendedScopeSnapshot,

            PreparedByStaffId = request.PreparedByStaffId ?? originalQuotation.PreparedByStaffId,
            ReviewedByStaffId = request.ReviewedByStaffId ?? originalQuotation.ReviewedByStaffId,
            ApprovedByStaffId = request.ApprovedByStaffId ?? originalQuotation.ApprovedByStaffId,
            Items = items,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.Quotations.Add(revisedQuotation);

        // Synchronize linked draft invoice if present
        if (draftInvoice != null)
        {
            draftInvoice.QuotationId = revisedQuotation.Id;
            _dbContext.InvoiceItems.RemoveRange(draftInvoice.Items);
            var newInvoiceItems = items.Select(qi => new InvoiceItem
            {
                PartId = qi.PartId,
                ItemDescription = qi.ItemDescription,
                Quantity = qi.Quantity,
                UnitPrice = qi.UnitPrice,
                TotalPrice = qi.TotalPrice
            }).ToList();
            draftInvoice.Items = newInvoiceItems;
            draftInvoice.Subtotal = grossSubtotal;
            draftInvoice.DiscountAmount = discountAmount;
            draftInvoice.TaxableSubtotal = taxableSubtotal;
            draftInvoice.IsVatApplied = isVatApplied;
            draftInvoice.VatRate = vatRate;
            draftInvoice.VatAmount = vatAmount;
            draftInvoice.GrandTotal = grandTotal;
            draftInvoice.BalanceDue = Math.Max(0.00m, grandTotal - draftInvoice.AmountPaid);
            if (!string.IsNullOrWhiteSpace(request.Notes)) draftInvoice.Notes = request.Notes;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(revisedQuotation, originalQuotation.ServiceRequest, originalQuotation.ServiceRequest?.Customer, originalQuotation.ServiceRequest?.Customer?.Company, validityDays, revisedQuotation.Notes, nextRevisionNumber));
    }

    public async Task<Result<QuotationDto>> UpdateCommercialAsync(long id, UpdateQuotationCommercialDto request, CancellationToken cancellationToken = default)
    {
        var quotation = await _dbContext.Quotations
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Equipment)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(q => q.PreparedByStaff)
            .Include(q => q.ReviewedByStaff)
            .Include(q => q.ApprovedByStaff)
            .Include(q => q.Items)
            .FirstOrDefaultAsync(q => q.Id == id, cancellationToken);

        if (quotation == null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.NotFound", $"Quotation with ID {id} was not found."));
        }

        // Tenancy / IDOR check for Technician role
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAuthorized = (quotation.ServiceRequest != null && (quotation.ServiceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId || (quotation.ServiceRequest.AssignedStaffMember != null && quotation.ServiceRequest.AssignedStaffMember.UserId == _currentUserService.UserId)))
                            || quotation.PreparedByStaffId == _currentUserService.StaffMemberId;
            if (!isAuthorized)
            {
                return Result.Failure<QuotationDto>(new Error("Auth.Forbidden", "You are not authorized to update this quotation."));
            }
        }

        var linkedInvoices = await _dbContext.Invoices
            .Include(i => i.Items)
            .Where(i => i.QuotationId == quotation.Id)
            .ToListAsync(cancellationToken);

        var hasIssuedOrPaidInvoice = linkedInvoices.Any(i => i.Status == InvoiceStatus.Issued || i.Status == InvoiceStatus.Paid || i.Status == InvoiceStatus.PartiallyPaid || i.FinalizedAt != null);
        if (hasIssuedOrPaidInvoice || quotation.Status == QuotationStatus.Approved || quotation.Status == QuotationStatus.Revised)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.Locked", "Approved, revised, or invoiced quotations cannot be modified."));
        }

        var draftInvoice = linkedInvoices.FirstOrDefault(i => i.Status == InvoiceStatus.Draft && i.FinalizedAt == null);

        if (request.Items != null && request.Items.Count > 0)
        {
            var itemValidation = await ValidateItemsAsync(request.Items, cancellationToken);
            if (itemValidation.IsFailure)
            {
                return Result.Failure<QuotationDto>(itemValidation.Error);
            }

            _dbContext.QuotationItems.RemoveRange(quotation.Items);
            var (grossSubtotal, items) = ProcessItems(request.Items);
            quotation.Items = items;
            quotation.Subtotal = grossSubtotal;
        }

        var discount = request.DiscountAmountAed ?? quotation.DiscountAmount;
        if (discount < 0) discount = 0m;
        if (discount > quotation.Subtotal)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidDiscount", "Discount amount cannot exceed the subtotal."));
        }
        quotation.DiscountAmount = discount;
        quotation.TaxableSubtotal = Math.Max(0.00m, quotation.Subtotal - discount);

        if (request.IsVatApplied.HasValue) quotation.IsVatApplied = request.IsVatApplied.Value;
        if (request.VatRate.HasValue)
        {
            if (request.VatRate.Value < 0 || request.VatRate.Value > 100)
            {
                return Result.Failure<QuotationDto>(new Error("Quotation.InvalidVatRate", "VAT rate must be between 0% and 100%."));
            }
            quotation.VatRate = request.VatRate.Value;
        }

        quotation.VatAmount = quotation.IsVatApplied 
            ? Math.Round(quotation.TaxableSubtotal * (quotation.VatRate / 100.00m), 2, MidpointRounding.AwayFromZero)
            : 0.00m;
        quotation.GrandTotal = quotation.TaxableSubtotal + quotation.VatAmount;

        if (!string.IsNullOrWhiteSpace(request.PaymentTerms)) quotation.PaymentTerms = request.PaymentTerms;
        if (request.WarrantyDuration.HasValue && request.WarrantyDuration.Value > 0) quotation.WarrantyDuration = request.WarrantyDuration.Value;
        if (!string.IsNullOrWhiteSpace(request.WarrantyUnit)) quotation.WarrantyUnit = request.WarrantyUnit;
        if (!string.IsNullOrWhiteSpace(request.WarrantyDescription)) quotation.WarrantyDescription = request.WarrantyDescription;
        if (!string.IsNullOrWhiteSpace(request.ScopeSummary)) quotation.ScopeSummary = request.ScopeSummary;
        if (request.Notes != null) quotation.Notes = request.Notes;
        if (request.PreparedByStaffId.HasValue) quotation.PreparedByStaffId = request.PreparedByStaffId.Value;
        if (request.ReviewedByStaffId.HasValue) quotation.ReviewedByStaffId = request.ReviewedByStaffId.Value;
        if (request.ApprovedByStaffId.HasValue) quotation.ApprovedByStaffId = request.ApprovedByStaffId.Value;

        quotation.UpdatedAt = DateTime.UtcNow;

        // Synchronize linked draft invoice if present
        if (draftInvoice != null && request.Items != null && request.Items.Count > 0)
        {
            _dbContext.InvoiceItems.RemoveRange(draftInvoice.Items);
            var newInvoiceItems = quotation.Items.Select(qi => new InvoiceItem
            {
                PartId = qi.PartId,
                ItemDescription = qi.ItemDescription,
                Quantity = qi.Quantity,
                UnitPrice = qi.UnitPrice,
                TotalPrice = qi.TotalPrice
            }).ToList();
            draftInvoice.Items = newInvoiceItems;
            draftInvoice.Subtotal = quotation.Subtotal;
            draftInvoice.DiscountAmount = quotation.DiscountAmount;
            draftInvoice.TaxableSubtotal = quotation.TaxableSubtotal;
            draftInvoice.IsVatApplied = quotation.IsVatApplied;
            draftInvoice.VatRate = quotation.VatRate;
            draftInvoice.VatAmount = quotation.VatAmount;
            draftInvoice.GrandTotal = quotation.GrandTotal;
            draftInvoice.BalanceDue = Math.Max(0.00m, quotation.GrandTotal - draftInvoice.AmountPaid);
            if (!string.IsNullOrWhiteSpace(quotation.Notes)) draftInvoice.Notes = quotation.Notes;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        var revNum = CalculateRevisionNumber(quotation);
        return Result.Success(MapToDto(quotation, quotation.ServiceRequest, quotation.ServiceRequest?.Customer, quotation.ServiceRequest?.Customer?.Company, validityDays: 30, notes: quotation.Notes, revNum));
    }

    public async Task<Result<IReadOnlyList<ServiceRequestDto>>> GetEligibleServiceRequestsForQuotationAsync(CancellationToken cancellationToken = default)
    {
        // Eligible Service Requests:
        // 1. Not completed
        // 2. Does not already have an active/pending/approved quotation
        var requests = await _dbContext.ServiceRequests
            .AsNoTracking()
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .Include(s => s.RequiredParts)
            .Include(s => s.Quotations)
            .Include(s => s.Invoices)
            .Where(s => s.Status != ServiceRequestStatus.Completed
                     && !_dbContext.Quotations.Any(q => q.ServiceRequestId == s.Id && q.Status != QuotationStatus.Rejected && q.ParentQuotationId == null))
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync(cancellationToken);

        var dtos = requests.Select(r => MapServiceRequestToDto(r, r.Customer, r.Equipment, r.AssignedStaffMember)).ToList();
        return Result.Success<IReadOnlyList<ServiceRequestDto>>(dtos);
    }

    private static ServiceRequestDto MapServiceRequestToDto(ServiceRequest sr, Customer? customer, Equipment? equipment, StaffMember? assignedStaff)
    {
        var businessName = !string.IsNullOrWhiteSpace(sr.BusinessName) 
            ? sr.BusinessName 
            : (customer?.Company?.CompanyName ?? $"{customer?.FirstName} {customer?.LastName}".Trim());

        var contactPerson = !string.IsNullOrWhiteSpace(sr.ContactPerson) 
            ? sr.ContactPerson 
            : (customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : businessName);

        var customerPhone = !string.IsNullOrWhiteSpace(sr.CustomerPhone) 
            ? sr.CustomerPhone 
            : customer?.Phone;

        var whatsAppNumber = !string.IsNullOrWhiteSpace(sr.WhatsAppNumber) 
            ? sr.WhatsAppNumber 
            : customerPhone;

        var locationArea = !string.IsNullOrWhiteSpace(sr.LocationArea) 
            ? sr.LocationArea 
            : customer?.Company?.City;

        var serviceAddress = !string.IsNullOrWhiteSpace(sr.ServiceAddress) 
            ? sr.ServiceAddress 
            : customer?.Company?.Address;

        var serviceLocation = !string.IsNullOrWhiteSpace(serviceAddress) && !string.IsNullOrWhiteSpace(locationArea)
            ? $"{serviceAddress}, {locationArea}"
            : (serviceAddress ?? locationArea ?? "Dubai, UAE");

        var equipmentSummary = equipment != null 
            ? $"{equipment.Brand} {equipment.Model} ({equipment.SerialNumber})".Trim() 
            : (!string.IsNullOrWhiteSpace(sr.EquipmentType) ? $"{sr.EquipmentType} {sr.EquipmentModel}".Trim() : null);

        var attachments = sr.Attachments?.Select(a => new ServiceRequestAttachmentDto(
            a.Id,
            a.OriginalFileName,
            a.ContentType,
            a.FileSize,
            a.CreatedAt
        )).ToList();

        var requiredParts = sr.RequiredParts?.Select(p => new ServiceRequestPartDto(
            p.Id,
            p.ServiceRequestId,
            p.PartId,
            p.PartSource,
            p.PartNumber,
            p.PartName,
            p.Quantity,
            p.UnitPrice,
            p.TotalPrice,
            p.Notes,
            p.Description,
            p.Supplier
        )).ToList() ?? new List<ServiceRequestPartDto>();

        var partsSubtotal = requiredParts.Sum(p => p.TotalPriceAed);

        var primaryQuote = sr.Quotations?.OrderByDescending(q => q.CreatedAt).FirstOrDefault();
        var primaryInvoice = sr.Invoices?.OrderByDescending(i => i.CreatedAt).FirstOrDefault();

        return new ServiceRequestDto(
            sr.Id,
            sr.ReferenceCode,
            sr.CustomerId,
            contactPerson,
            businessName,
            serviceLocation,
            sr.EquipmentId,
            equipmentSummary,
            assignedStaff?.Id ?? sr.AssignedStaffMemberId,
            assignedStaff?.StaffName,
            assignedStaff?.PhoneNumber,
            sr.Priority,
            sr.Status,
            sr.PreferredVisitDate,
            sr.ProblemDescription,
            sr.DiagnosticFindings,
            sr.RecommendedScope,
            sr.EstimatedLaborHours,
            sr.DiagnosedAt,
            sr.ClosedAt,
            sr.CreatedAt,
            sr.UpdatedAt,
            attachments,
            sr.ServiceType,
            customerPhone,
            customer?.Email,
            businessName,
            contactPerson,
            whatsAppNumber,
            locationArea,
            serviceAddress,
            sr.LandmarkNotes,
            sr.EquipmentType,
            sr.EquipmentModel,
            sr.AdditionalNotes,
            requiredParts,
            partsSubtotal,
            sr.LocationName,
            sr.MapUrl,
            sr.Latitude,
            sr.Longitude,
            sr.CreationSource,
            sr.CreatedByUserId,
            sr.CreatedByUser?.Username,
            primaryQuote?.Id,
            primaryQuote?.QuotationNumber,
            primaryQuote?.Status.ToString(),
            primaryQuote?.GrandTotal,
            primaryQuote != null,
            primaryInvoice?.Id,
            primaryInvoice?.InvoiceNumber,
            primaryInvoice?.Status.ToString(),
            primaryInvoice?.GrandTotal,
            primaryInvoice?.AmountPaid,
            primaryInvoice?.BalanceDue,
            primaryInvoice != null
        );
    }

    private async Task<Result> ValidateItemsAsync(IReadOnlyList<CreateQuotationItemDto> items, CancellationToken cancellationToken)
    {
        if (items is null || items.Count == 0)
        {
            return Result.Failure(new Error("Quotation.EmptyItems", "At least one quotation line item is required."));
        }

        foreach (var item in items)
        {
            if (string.IsNullOrWhiteSpace(item.ItemDescription))
            {
                return Result.Failure(new Error("Quotation.InvalidItemDescription", "Line item description cannot be empty."));
            }

            var isLabor = string.Equals(item.ItemType, "Labor", StringComparison.OrdinalIgnoreCase) ||
                          item.ChargeAmountAed.HasValue;

            if (isLabor)
            {
                var charge = item.ChargeAmountAed ?? item.UnitPriceAed ?? 0m;
                if (charge < 0)
                {
                    return Result.Failure(new Error("Quotation.InvalidChargeAmount", "Labor/service charge amount cannot be negative."));
                }
            }
            else
            {
                var qty = item.Quantity ?? 1;
                if (qty <= 0)
                {
                    return Result.Failure(new Error("Quotation.InvalidQuantity", "Line item quantity must be greater than zero."));
                }

                var unitPrice = item.UnitPriceAed ?? 0m;
                if (unitPrice < 0)
                {
                    return Result.Failure(new Error("Quotation.InvalidUnitPrice", "Unit price cannot be negative."));
                }

                if (item.PartId.HasValue && item.PartId.Value > 0)
                {
                    var partExists = await _dbContext.Parts.AnyAsync(p => p.Id == item.PartId.Value, cancellationToken);
                    if (!partExists)
                    {
                        return Result.Failure(new Error("Quotation.PartNotFound", $"Referenced catalog part with ID {item.PartId.Value} does not exist."));
                    }
                }
            }
        }

        return Result.Success();
    }

    private static (decimal GrossSubtotal, List<QuotationItem>) ProcessItems(IReadOnlyList<CreateQuotationItemDto> itemDtos)
    {
        decimal grossSubtotal = 0m;
        var items = new List<QuotationItem>();

        foreach (var dto in itemDtos)
        {
            var isLabor = string.Equals(dto.ItemType, "Labor", StringComparison.OrdinalIgnoreCase) ||
                          dto.ChargeAmountAed.HasValue;

            decimal totalPrice;
            int quantity;
            decimal unitPrice;

            if (isLabor)
            {
                totalPrice = dto.ChargeAmountAed ?? dto.UnitPriceAed ?? 0m;
                quantity = 1;
                unitPrice = totalPrice;
            }
            else
            {
                quantity = dto.Quantity ?? 1;
                unitPrice = dto.UnitPriceAed ?? 0m;
                totalPrice = quantity * unitPrice;
            }

            grossSubtotal += totalPrice;

            items.Add(new QuotationItem
            {
                PartId = (isLabor || !dto.PartId.HasValue || dto.PartId.Value <= 0) ? null : dto.PartId,
                ItemDescription = dto.ItemDescription,
                Quantity = quantity,
                UnitPrice = unitPrice,
                TotalPrice = totalPrice
            });
        }

        return (grossSubtotal, items);
    }

    private static int CalculateRevisionNumber(Quotation q)
    {
        if (q.QuotationNumber.Contains("-R"))
        {
            var parts = q.QuotationNumber.Split("-R");
            if (parts.Length > 1 && int.TryParse(parts[1], out var rNum))
            {
                return rNum;
            }
        }
        return 0;
    }

    private static QuotationDto MapToDto(Quotation q, ServiceRequest? sr, Customer? customer, Company? company, int validityDays, string? notes, int revisionNumber)
    {
        var customerName = q.CustomerNameSnapshot ?? sr?.ContactPerson ?? (customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : (sr?.BusinessName ?? "Commercial Client"));
        var companyName = q.CompanyNameSnapshot ?? sr?.BusinessName ?? company?.CompanyName ?? customer?.Company?.CompanyName;
        var companyId = company?.Id ?? customer?.CompanyId;

        var leadEng = q.TechnicianNameSnapshot ?? sr?.AssignedStaffMember?.StaffName ?? "Senior Engineering Specialist";

        var compSignatory = company != null && company.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(company.ManagerName) ? company.ManagerName : company.OwnerName)
            : (!string.IsNullOrWhiteSpace(company?.OwnerName) ? company.OwnerName : company?.ManagerName);

        var compSignatoryRole = company != null && company.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(company.ManagerDesignation) ? company.ManagerDesignation : "General Manager")
            : (!string.IsNullOrWhiteSpace(company?.OwnerDesignation) ? company.OwnerDesignation : "Managing Director");

        var compReviewer = company != null && company.DocumentSignatory == "Manager"
            ? company.OwnerName
            : company?.ManagerName;

        var preparedName = q.PreparedByStaff?.StaffName ?? q.CreatedByName ?? (sr?.AssignedStaffMember?.StaffName ?? "Service Administration");
        var preparedRole = q.PreparedByStaff?.Expertise ?? "Service Administrator";
        var reviewedName = q.ReviewedByStaff?.StaffName ?? (compReviewer != null ? $"{compReviewer} (Reviewer)" : "Lead Operations Engineer");
        var reviewedRole = q.ReviewedByStaff?.Expertise ?? "Operations Engineer";
        var approvedName = q.ApprovedByName ?? q.ApprovedByStaff?.StaffName ?? (!string.IsNullOrWhiteSpace(q.SignatoryName) ? q.SignatoryName : (!string.IsNullOrWhiteSpace(compSignatory) ? compSignatory : "Authorized Approver"));
        var approvedRole = q.ApprovedByStaff?.Expertise ?? (!string.IsNullOrWhiteSpace(q.SignatoryDesignation) ? q.SignatoryDesignation : (!string.IsNullOrWhiteSpace(compSignatoryRole) ? compSignatoryRole : "Director of Technical Operations"));

        var itemDtos = q.Items?.Select(i =>
        {
            var isLabor = i.PartId == null && (
                i.ItemDescription.Contains("Labor", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Service", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Repair", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Overhaul", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Diagnostic", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Calibration", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Inspection", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Replacement &", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Installation", StringComparison.OrdinalIgnoreCase)
            );

            if (isLabor)
            {
                return new QuotationItemDto(
                    i.Id,
                    null,
                    i.ItemDescription,
                    i.Quantity > 0 ? i.Quantity : 1,
                    i.UnitPrice > 0 ? i.UnitPrice : i.TotalPrice,
                    i.TotalPrice,
                    "Labor",
                    i.TotalPrice
                );
            }

            return new QuotationItemDto(
                i.Id,
                i.PartId,
                i.ItemDescription,
                i.Quantity,
                i.UnitPrice,
                i.TotalPrice,
                "Part",
                null
            );
        }).ToList() ?? new List<QuotationItemDto>();

        var customerEmail = customer?.Email;
        var customerTrn = customer?.Company?.TrnNumber;
        var compTrn = company?.TrnNumber ?? "100492817200003";
        var tradeLic = company?.TradeLicenseNumber ?? "CN-1092834";
        var compAddr = company?.Address ?? "P.O. Box 94821, Dubai & Abu Dhabi, United Arab Emirates";
        var compPhone = company?.ContactPhone ?? "+971 4 888 9900";

        return new QuotationDto(
            q.Id,
            q.QuotationNumber,
            revisionNumber,
            q.ParentQuotationId,
            q.ServiceRequestId,
            sr?.CustomerId,
            customerName,
            companyId,
            companyName,
            q.Subtotal,
            q.DiscountAmount,
            q.GrandTotal,
            q.Status,
            q.CreatedAt.AddDays(validityDays),
            q.PaymentTerms ?? "Net 30 Days",
            q.WarrantyDuration > 0 ? q.WarrantyDuration : 90,
            q.WarrantyUnit ?? "Days",
            q.WarrantyDescription ?? "Commercial warranty on OEM spare parts & workmanship",
            q.ScopeSummary ?? sr?.ProblemDescription ?? "Commercial service proposal",
            leadEng,
            q.PreparedByStaffId,
            preparedName,
            preparedRole,
            q.ReviewedByStaffId,
            reviewedName,
            reviewedRole,
            q.ApprovedByStaffId,
            approvedName,
            approvedRole,
            notes ?? q.Notes,
            itemDtos,
            q.CreatedAt,
            q.UpdatedAt,
            q.TaxableSubtotal,
            q.IsVatApplied,
            q.VatRate,
            q.VatAmount,
            sr?.ReferenceCode,
            leadEng,
            q.PhoneSnapshot ?? sr?.CustomerPhone ?? customer?.Phone,
            customerEmail,
            customerTrn,
            q.ServiceAddressSnapshot ?? sr?.ServiceAddress ?? company?.Address,
            q.EquipmentSummarySnapshot ?? (sr?.Equipment != null ? $"{sr.Equipment.Brand} {sr.Equipment.Model} ({sr.Equipment.SerialNumber})" : (!string.IsNullOrWhiteSpace(sr?.EquipmentType) ? $"{sr.EquipmentType} {sr.EquipmentModel}".Trim() : null)),
            q.DiagnosticFindingsSnapshot ?? sr?.DiagnosticFindings,
            q.RecommendedScopeSnapshot ?? sr?.RecommendedScope,
            q.CreatedByUserId,
            q.CreatedByName,
            q.ApprovedByUserId,
            q.ApprovedByName,
            q.ApprovedAt,
            q.SignatoryName,
            q.SignatoryDesignation,
            compTrn,
            tradeLic,
            compAddr,
            compPhone
        );
    }
}
