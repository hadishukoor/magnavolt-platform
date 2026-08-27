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

        // DUPLICATE QUOTATION PROTECTION: Enforce 1 quotation family per Service Request
        var existingQuotation = await _dbContext.Quotations
            .AsNoTracking()
            .FirstOrDefaultAsync(q => q.ServiceRequestId == serviceRequest.Id && q.Status != QuotationStatus.Rejected, cancellationToken);

        if (existingQuotation != null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.AlreadyExists", $"A quotation ({existingQuotation.QuotationNumber}) already exists for this service request. To modify it, please create a revision."));
        }

        var preparedByStaffId = request.PreparedByStaffId ?? _currentUserService.StaffMemberId;

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);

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
            : (!string.IsNullOrWhiteSpace(serviceRequest.RecommendedScope)
                ? serviceRequest.RecommendedScope
                : serviceRequest.ProblemDescription);

        // Derive Authorized Signatory Snapshot from Company Settings
        string signatoryName = "BASHEER MUKKUVACHERI";
        string signatoryDesignation = "Managing Director";
        if (primaryCompany != null)
        {
            var isManagerSignatory = string.Equals(primaryCompany.DocumentSignatory, "Manager", StringComparison.OrdinalIgnoreCase);
            if (isManagerSignatory && !string.IsNullOrWhiteSpace(primaryCompany.ManagerName))
            {
                signatoryName = primaryCompany.ManagerName;
                signatoryDesignation = !string.IsNullOrWhiteSpace(primaryCompany.ManagerDesignation) ? primaryCompany.ManagerDesignation : "General Manager";
            }
            else if (!string.IsNullOrWhiteSpace(primaryCompany.OwnerName))
            {
                signatoryName = primaryCompany.OwnerName;
                signatoryDesignation = !string.IsNullOrWhiteSpace(primaryCompany.OwnerDesignation) ? primaryCompany.OwnerDesignation : "Managing Director";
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

        var isTechnician = _currentUserService.IsAuthenticated && _currentUserService.IsTechnician;
        string createdByName;
        long? createdByUserId = _currentUserService.UserId ?? 1;

        if (isTechnician)
        {
            var techStaff = await _dbContext.StaffMembers.AsNoTracking().FirstOrDefaultAsync(s => s.Id == _currentUserService.StaffMemberId || s.UserId == _currentUserService.UserId, cancellationToken);
            createdByName = techStaff?.StaffName ?? _currentUserService.Username ?? "Technician";
            preparedByStaffId = techStaff?.Id ?? request.PreparedByStaffId;
        }
        else
        {
            createdByName = _currentUserService.Username ?? "admin";
        }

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
            PaymentTerms = !string.IsNullOrWhiteSpace(request.PaymentTerms) ? request.PaymentTerms : string.Empty,
            WarrantyDuration = request.WarrantyDuration.HasValue && request.WarrantyDuration.Value > 0 ? request.WarrantyDuration.Value : 0,
            WarrantyUnit = !string.IsNullOrWhiteSpace(request.WarrantyUnit) ? request.WarrantyUnit : (request.WarrantyDuration.HasValue && request.WarrantyDuration.Value > 0 ? "Days" : string.Empty),
            WarrantyDescription = !string.IsNullOrWhiteSpace(request.WarrantyDescription) ? request.WarrantyDescription : string.Empty,
            ScopeSummary = scopeSummary ?? string.Empty,
            Notes = request.Notes,
            
            // Dynamic Actor & Signatory Tracking
            CreatedByUserId = createdByUserId,
            CreatedByName = createdByName,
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
        var isAdminOverride = !isTechnician && serviceRequest.AssignedStaffMemberId == null;
        var auditAction = isAdminOverride
            ? $"ADMIN OVERRIDE: Quotation {quotationNumber} created by {createdByName} (Administrator) for unassigned Service Request {serviceRequest.ReferenceCode} with total AED {grandTotal:F2}."
            : $"Quotation {quotationNumber} created for Service Request {serviceRequest.ReferenceCode} ({companyNameSnap ?? "Commercial Customer"}) with total AED {grandTotal:F2} by {createdByName}.";

        var auditLog = new AuditLog
        {
            EntityName = "Quotation",
            EntityId = quotation.Id,
            Action = auditAction,
            PerformedByUserId = createdByUserId ?? 1,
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

        return Result.Success(MapToDto(quotation, serviceRequest, serviceRequest.Customer, serviceRequest.Customer?.Company, primaryCompany, validityDays, quotation.Notes, revisionNumber: 0));
    }

    public async Task<Result<QuotationDto>> CreateCommercialAsync(CreateCommercialQuotationDto request, CancellationToken cancellationToken = default)
    {
        // 1. RBAC Guard: Commercial quotations are Admin-only
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            return Result.Failure<QuotationDto>(new Error("Auth.Forbidden", "Only administrators can create Custom Commercial Quotations."));
        }

        // 2. Validate Items
        if (request.Items == null || request.Items.Count == 0)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.EmptyItems", "At least one commercial equipment or line item is required."));
        }

        foreach (var item in request.Items)
        {
            if (string.IsNullOrWhiteSpace(item.ItemName) && string.IsNullOrWhiteSpace(item.ItemDescription))
            {
                return Result.Failure<QuotationDto>(new Error("Quotation.InvalidItem", "Every line item must have a name or description."));
            }
            if (item.Quantity <= 0)
            {
                return Result.Failure<QuotationDto>(new Error("Quotation.InvalidQuantity", "Item quantity must be greater than zero."));
            }
            if (item.UnitPriceAed < 0)
            {
                return Result.Failure<QuotationDto>(new Error("Quotation.InvalidUnitPrice", "Unit price cannot be negative."));
            }
            if (item.DiscountAmountAed < 0)
            {
                return Result.Failure<QuotationDto>(new Error("Quotation.InvalidDiscount", "Line discount cannot be negative."));
            }
        }

        // 3. Resolve Customer & Company
        Customer? customer = null;
        if (request.CustomerId.HasValue && request.CustomerId.Value > 0)
        {
            customer = await _dbContext.Customers
                .Include(c => c.Company)
                .FirstOrDefaultAsync(c => c.Id == request.CustomerId.Value, cancellationToken);

            if (customer == null)
            {
                return Result.Failure<QuotationDto>(new Error("Quotation.CustomerNotFound", $"Customer with ID {request.CustomerId.Value} was not found."));
            }
        }
        else if (!string.IsNullOrWhiteSpace(request.CustomerName) || !string.IsNullOrWhiteSpace(request.CompanyName))
        {
            var clientName = !string.IsNullOrWhiteSpace(request.CustomerName) ? request.CustomerName.Trim() : "Commercial Client";
            var parts = clientName.Split(' ', 2, StringSplitOptions.RemoveEmptyEntries);
            var firstName = parts.Length > 0 ? parts[0] : clientName;
            var lastName = parts.Length > 1 ? parts[1] : string.Empty;

            Company? comp = null;
            if (!string.IsNullOrWhiteSpace(request.CompanyName))
            {
                var compName = request.CompanyName.Trim();
                comp = await _dbContext.Companies.FirstOrDefaultAsync(c => c.CompanyName.ToLower() == compName.ToLower(), cancellationToken);
                if (comp == null)
                {
                    comp = new Company
                    {
                        CompanyName = compName,
                        Address = request.ServiceAddress ?? "Dubai, UAE",
                        City = "Dubai",
                        TrnNumber = request.CustomerTrn,
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };
                    _dbContext.Companies.Add(comp);
                    await _dbContext.SaveChangesAsync(cancellationToken);
                }
            }

            customer = new Customer
            {
                CompanyId = comp?.Id,
                FirstName = firstName,
                LastName = lastName,
                Phone = request.CustomerPhone ?? "+971500000000",
                Email = request.CustomerEmail ?? string.Empty,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            _dbContext.Customers.Add(customer);
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        // 4. Calculation Engine
        decimal grossSubtotal = 0.00m;
        var quotationItems = new List<QuotationItem>();
        int sortIndex = 0;

        foreach (var itemDto in request.Items)
        {
            var qty = itemDto.Quantity > 0 ? itemDto.Quantity : 1;
            var unitPrice = itemDto.UnitPriceAed;
            var lineDisc = Math.Max(0.00m, itemDto.DiscountAmountAed);
            var lineSubtotal = Math.Max(0.00m, (qty * unitPrice) - lineDisc);
            grossSubtotal += lineSubtotal;

            var desc = !string.IsNullOrWhiteSpace(itemDto.ItemDescription)
                ? itemDto.ItemDescription
                : (itemDto.ItemName ?? "Commercial Item");

            quotationItems.Add(new QuotationItem
            {
                PartId = (itemDto.PartId.HasValue && itemDto.PartId.Value > 0) ? itemDto.PartId : null,
                ItemName = itemDto.ItemName,
                ItemDescription = desc,
                Brand = itemDto.Brand,
                Model = itemDto.Model,
                Unit = !string.IsNullOrWhiteSpace(itemDto.Unit) ? itemDto.Unit.ToUpper().Trim() : "PCS",
                Quantity = qty,
                UnitPrice = unitPrice,
                DiscountAmount = lineDisc,
                TotalPrice = lineSubtotal,
                SortOrder = sortIndex++
            });
        }

        var overallDiscount = Math.Max(0.00m, request.DiscountAmountAed);
        if (overallDiscount > grossSubtotal)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidDiscount", "Discount amount cannot exceed the items subtotal."));
        }

        var additionalCharges = Math.Max(0.00m, request.AdditionalChargesAed);
        var taxableSubtotal = Math.Max(0.00m, (grossSubtotal - overallDiscount) + additionalCharges);

        var isVatApplied = request.IsVatApplied;
        var vatRate = request.VatRate ?? 5.00m;
        var vatAmount = isVatApplied ? Math.Round(taxableSubtotal * (vatRate / 100.00m), 2, MidpointRounding.AwayFromZero) : 0.00m;
        var grandTotal = taxableSubtotal + vatAmount;

        // 5. Distinct Numbering: CQ-YYYY-XXXX
        var currentYear = DateTime.UtcNow.Year;
        var countThisYear = await _dbContext.Quotations
            .CountAsync(q => q.CreatedAt.Year == currentYear && q.QuotationType == QuotationType.Commercial && q.ParentQuotationId == null, cancellationToken);

        var quotationNumber = $"CQ-{currentYear}-{(countThisYear + 1):D4}";
        var validityDays = request.ValidityDays > 0 ? request.ValidityDays : 30;

        // 6. Create Entity
        var quotation = new Quotation
        {
            QuotationNumber = quotationNumber,
            QuotationType = QuotationType.Commercial,
            ServiceRequestId = null,
            CustomerId = customer?.Id,
            ParentQuotationId = null,
            Status = QuotationStatus.Draft,
            CurrencyCode = "AED",
            Subtotal = grossSubtotal,
            DiscountAmount = overallDiscount,
            AdditionalCharges = additionalCharges,
            AdditionalChargesDescription = request.AdditionalChargesDescription,
            TaxableSubtotal = taxableSubtotal,
            IsVatApplied = isVatApplied,
            VatRate = vatRate,
            VatAmount = vatAmount,
            GrandTotal = grandTotal,
            ValidUntil = DateTime.UtcNow.AddDays(validityDays),

            ProjectName = request.ProjectName,
            CustomerReference = request.CustomerReference,
            AttentionTo = request.AttentionTo,

            PaymentTerms = request.PaymentTerms ?? string.Empty,
            DeliveryTerms = request.DeliveryTerms,
            DeliveryTimeline = request.DeliveryTimeline,
            WarrantyDuration = request.WarrantyDuration ?? 0,
            WarrantyUnit = request.WarrantyUnit ?? "Days",
            WarrantyDescription = request.WarrantyDescription ?? string.Empty,
            InstallationScope = request.InstallationScope,
            Exclusions = request.Exclusions,
            GeneralTerms = request.GeneralTerms,
            ScopeSummary = request.ProjectName ?? "Commercial Quotation",
            Notes = request.Notes,

            CustomerNameSnapshot = customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : request.CustomerName,
            CompanyNameSnapshot = customer?.Company?.CompanyName ?? request.CompanyName,
            PhoneSnapshot = customer?.Phone ?? request.CustomerPhone,
            CustomerEmailSnapshot = customer?.Email ?? request.CustomerEmail,
            CustomerTrnSnapshot = customer?.Company?.TrnNumber ?? request.CustomerTrn,
            ServiceAddressSnapshot = request.ServiceAddress ?? customer?.Company?.Address,

            CreatedByUserId = _currentUserService.UserId ?? 1,
            CreatedByName = _currentUserService.Username ?? "Administrator",
            PreparedByStaffId = request.PreparedByStaffId,
            ReviewedByStaffId = request.ReviewedByStaffId,
            ApprovedByStaffId = request.ApprovedByStaffId,

            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
            Items = quotationItems
        };

        _dbContext.Quotations.Add(quotation);

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "CommercialQuotation",
            EntityId = 0,
            Action = $"Created Custom Commercial Quotation {quotationNumber} for {quotation.CompanyNameSnapshot ?? quotation.CustomerNameSnapshot} (AED {grandTotal:N2})",
            PerformedByUserId = _currentUserService.UserId ?? 1,
            CreatedAt = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        return Result.Success(MapToDto(quotation, null, customer, customer?.Company, primaryCompany, validityDays, quotation.Notes, revisionNumber: 0));
    }

    public async Task<Result<QuotationDto>> UpdateCommercialQuotationAsync(long id, CreateCommercialQuotationDto request, CancellationToken cancellationToken = default)
    {
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            return Result.Failure<QuotationDto>(new Error("Auth.Forbidden", "Only administrators can edit Custom Commercial Quotations."));
        }

        var quotation = await _dbContext.Quotations
            .Include(q => q.Customer)
                .ThenInclude(c => c.Company)
            .Include(q => q.Items)
            .FirstOrDefaultAsync(q => q.Id == id, cancellationToken);

        if (quotation == null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.NotFound", $"Quotation with ID {id} was not found."));
        }

        if (quotation.QuotationType != QuotationType.Commercial)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidType", "This method is only for Custom Commercial Quotations."));
        }

        if (quotation.Status == QuotationStatus.Invoiced)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.AlreadyInvoiced", "Invoiced commercial quotations cannot be modified."));
        }

        if (request.Items == null || request.Items.Count == 0)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.EmptyItems", "At least one commercial equipment or line item is required."));
        }

        // Recalculate Items
        decimal grossSubtotal = 0.00m;
        _dbContext.QuotationItems.RemoveRange(quotation.Items);

        var newItems = new List<QuotationItem>();
        int sortIndex = 0;
        foreach (var itemDto in request.Items)
        {
            var qty = itemDto.Quantity > 0 ? itemDto.Quantity : 1;
            var unitPrice = itemDto.UnitPriceAed;
            var lineDisc = Math.Max(0.00m, itemDto.DiscountAmountAed);
            var lineSubtotal = Math.Max(0.00m, (qty * unitPrice) - lineDisc);
            grossSubtotal += lineSubtotal;

            var desc = !string.IsNullOrWhiteSpace(itemDto.ItemDescription)
                ? itemDto.ItemDescription
                : (itemDto.ItemName ?? "Commercial Item");

            newItems.Add(new QuotationItem
            {
                QuotationId = quotation.Id,
                PartId = (itemDto.PartId.HasValue && itemDto.PartId.Value > 0) ? itemDto.PartId : null,
                ItemName = itemDto.ItemName,
                ItemDescription = desc,
                Brand = itemDto.Brand,
                Model = itemDto.Model,
                Unit = !string.IsNullOrWhiteSpace(itemDto.Unit) ? itemDto.Unit.ToUpper().Trim() : "PCS",
                Quantity = qty,
                UnitPrice = unitPrice,
                DiscountAmount = lineDisc,
                TotalPrice = lineSubtotal,
                SortOrder = sortIndex++
            });
        }

        var overallDiscount = Math.Max(0.00m, request.DiscountAmountAed);
        if (overallDiscount > grossSubtotal)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidDiscount", "Discount amount cannot exceed the items subtotal."));
        }

        var additionalCharges = Math.Max(0.00m, request.AdditionalChargesAed);
        var grandTotal = Math.Max(0.00m, (grossSubtotal - overallDiscount) + additionalCharges);

        quotation.Subtotal = grossSubtotal;
        quotation.DiscountAmount = overallDiscount;
        quotation.AdditionalCharges = additionalCharges;
        quotation.AdditionalChargesDescription = request.AdditionalChargesDescription;
        quotation.TaxableSubtotal = grandTotal;
        quotation.IsVatApplied = false;
        quotation.VatRate = 0.00m;
        quotation.VatAmount = 0.00m;
        quotation.GrandTotal = grandTotal;

        if (request.ValidityDays > 0)
        {
            quotation.ValidUntil = DateTime.UtcNow.AddDays(request.ValidityDays);
        }

        // Customer & Party Snapshot Updates
        if (!string.IsNullOrWhiteSpace(request.CustomerName))
        {
            quotation.CustomerNameSnapshot = request.CustomerName.Trim();
        }
        if (!string.IsNullOrWhiteSpace(request.CompanyName))
        {
            quotation.CompanyNameSnapshot = request.CompanyName.Trim();
        }
        if (!string.IsNullOrWhiteSpace(request.CustomerPhone))
        {
            quotation.PhoneSnapshot = request.CustomerPhone.Trim();
        }
        if (!string.IsNullOrWhiteSpace(request.CustomerEmail))
        {
            quotation.CustomerEmailSnapshot = request.CustomerEmail.Trim();
        }
        if (!string.IsNullOrWhiteSpace(request.ServiceAddress))
        {
            quotation.ServiceAddressSnapshot = request.ServiceAddress.Trim();
        }
        if (request.CustomerTrn != null)
        {
            quotation.CustomerTrnSnapshot = request.CustomerTrn.Trim();
        }

        // Synchronize linked Customer/Company record if present
        if (quotation.Customer != null)
        {
            if (!string.IsNullOrWhiteSpace(request.CustomerName))
            {
                var clientName = request.CustomerName.Trim();
                var parts = clientName.Split(' ', 2, StringSplitOptions.RemoveEmptyEntries);
                quotation.Customer.FirstName = parts.Length > 0 ? parts[0] : clientName;
                quotation.Customer.LastName = parts.Length > 1 ? parts[1] : string.Empty;
            }
            if (!string.IsNullOrWhiteSpace(request.CustomerPhone))
            {
                quotation.Customer.Phone = request.CustomerPhone.Trim();
            }
            if (!string.IsNullOrWhiteSpace(request.CustomerEmail))
            {
                quotation.Customer.Email = request.CustomerEmail.Trim();
            }
            if (quotation.Customer.Company != null)
            {
                if (!string.IsNullOrWhiteSpace(request.CompanyName))
                {
                    quotation.Customer.Company.CompanyName = request.CompanyName.Trim();
                }
                if (!string.IsNullOrWhiteSpace(request.ServiceAddress))
                {
                    quotation.Customer.Company.Address = request.ServiceAddress.Trim();
                }
                if (request.CustomerTrn != null)
                {
                    quotation.Customer.Company.TrnNumber = request.CustomerTrn.Trim();
                }
            }
        }

        quotation.ProjectName = request.ProjectName;
        quotation.CustomerReference = request.CustomerReference;
        quotation.AttentionTo = request.AttentionTo;
        quotation.PaymentTerms = request.PaymentTerms ?? quotation.PaymentTerms;
        quotation.DeliveryTerms = request.DeliveryTerms;
        quotation.DeliveryTimeline = request.DeliveryTimeline;
        quotation.WarrantyDuration = request.WarrantyDuration ?? quotation.WarrantyDuration;
        quotation.WarrantyUnit = request.WarrantyUnit ?? quotation.WarrantyUnit;
        quotation.WarrantyDescription = request.WarrantyDescription ?? quotation.WarrantyDescription;
        quotation.InstallationScope = request.InstallationScope;
        quotation.Exclusions = request.Exclusions;
        quotation.GeneralTerms = request.GeneralTerms;
        quotation.ScopeSummary = request.ProjectName ?? quotation.ScopeSummary ?? "Commercial Quotation";
        quotation.Notes = request.Notes;
        quotation.UpdatedAt = DateTime.UtcNow;
        quotation.Items = newItems;

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "CommercialQuotation",
            EntityId = quotation.Id,
            Action = $"Updated Commercial Quotation {quotation.QuotationNumber} for {quotation.CompanyNameSnapshot ?? quotation.CustomerNameSnapshot} (AED {grandTotal:N2})",
            PerformedByUserId = _currentUserService.UserId ?? 1,
            CreatedAt = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);

        var revNum = CalculateRevisionNumber(quotation);
        var validityDays = (quotation.ValidUntil - quotation.CreatedAt).Days;
        if (validityDays <= 0) validityDays = 30;

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        return Result.Success(MapToDto(quotation, null, quotation.Customer, quotation.Customer?.Company, primaryCompany, validityDays, quotation.Notes, revNum));
    }

    public async Task<Result<QuotationDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var quotation = await _dbContext.Quotations
            .AsNoTracking()
            .Include(q => q.Customer)
                .ThenInclude(c => c.Company)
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
            if (quotation.QuotationType == QuotationType.Commercial)
            {
                return Result.Failure<QuotationDto>(new Error("Auth.Forbidden", "Technicians cannot access standalone commercial quotations."));
            }

            var isAuthorized = (quotation.ServiceRequest != null && (quotation.ServiceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId || (quotation.ServiceRequest.AssignedStaffMember != null && quotation.ServiceRequest.AssignedStaffMember.UserId == _currentUserService.UserId)))
                            || quotation.PreparedByStaffId == _currentUserService.StaffMemberId;
            if (!isAuthorized)
            {
                return Result.Failure<QuotationDto>(new Error("Auth.Forbidden", "You are not authorized to view this quotation."));
            }
        }

        var customer = quotation.Customer ?? quotation.ServiceRequest?.Customer;
        var revisionNumber = CalculateRevisionNumber(quotation);
        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        return Result.Success(MapToDto(quotation, quotation.ServiceRequest, customer, customer?.Company, primaryCompany, validityDays: 30, notes: quotation.Notes, revisionNumber));
    }

    public async Task<Result<IReadOnlyList<QuotationDto>>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        IQueryable<Quotation> query = _dbContext.Quotations
            .AsNoTracking()
            .Include(q => q.Customer)
                .ThenInclude(c => c.Company)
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

        // Tenancy filtering for Technician role (strictly service quotations assigned to them)
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var techStaffId = _currentUserService.StaffMemberId;
            var techUserId = _currentUserService.UserId;
            query = query.Where(q => q.QuotationType == QuotationType.Service &&
                                  ((techStaffId != null && q.ServiceRequest != null && q.ServiceRequest.AssignedStaffMemberId == techStaffId)
                                || (techUserId != null && q.ServiceRequest != null && q.ServiceRequest.AssignedStaffMember != null && q.ServiceRequest.AssignedStaffMember.UserId == techUserId)
                                || (techStaffId != null && q.PreparedByStaffId == techStaffId)));
        }

        var allQuotations = await query
            .OrderByDescending(q => q.CreatedAt)
            .ToListAsync(cancellationToken);

        // Group by ticket/root identity to show ONLY the single latest active quotation per ticket/identity
        var consolidatedQuotations = allQuotations
            .GroupBy(q => q.ServiceRequestId.HasValue 
                ? $"SR_{q.ServiceRequestId.Value}" 
                : $"CQ_{q.ParentQuotationId ?? q.Id}_{q.QuotationNumber.Split("-R")[0]}")
            .Select(group => 
                // Prefer active (non-revised) quotation, otherwise latest by Id/CreatedAt
                group.FirstOrDefault(q => q.Status != QuotationStatus.Revised) ?? group.OrderByDescending(q => q.Id).First()
            )
            .OrderByDescending(q => q.CreatedAt)
            .ToList();

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);

        var dtos = consolidatedQuotations.Select(q =>
        {
            var customer = q.Customer ?? q.ServiceRequest?.Customer;
            var revNum = CalculateRevisionNumber(q);
            return MapToDto(q, q.ServiceRequest, customer, customer?.Company, primaryCompany, validityDays: 30, notes: q.Notes, revNum);
        }).ToList();

        return Result.Success<IReadOnlyList<QuotationDto>>(dtos);
    }

    public async Task<Result<QuotationDto>> UpdateAsync(long id, CreateQuotationDto request, CancellationToken cancellationToken = default)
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

        var linkedInvoices = await _dbContext.Invoices
            .Include(i => i.Items)
            .Where(i => i.QuotationId == quotation.Id)
            .ToListAsync(cancellationToken);

        var hasIssuedOrPaidInvoice = linkedInvoices.Any(i => i.Status == InvoiceStatus.Issued || i.Status == InvoiceStatus.Paid || i.Status == InvoiceStatus.PartiallyPaid || i.FinalizedAt != null);
        if (hasIssuedOrPaidInvoice)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.Locked", "This quotation is linked to an issued or finalized tax invoice and cannot be modified."));
        }

        var validationResult = await ValidateItemsAsync(request.Items, cancellationToken);
        if (validationResult.IsFailure)
        {
            return Result.Failure<QuotationDto>(validationResult.Error);
        }

        var oldGrandTotal = quotation.GrandTotal;
        var oldItemCount = quotation.Items.Count;

        var (grossSubtotal, processedItems) = ProcessItems(request.Items);
        var discountAmount = Math.Max(0.00m, request.DiscountAmountAed);
        if (discountAmount > grossSubtotal)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidDiscount", "Discount amount cannot exceed items subtotal."));
        }

        var taxableSubtotal = grossSubtotal - discountAmount;
        var vatRate = request.VatRate ?? quotation.VatRate;
        if (vatRate < 0 || vatRate > 100)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidVatRate", "VAT rate must be between 0% and 100%."));
        }

        var isVatApplied = request.IsVatApplied;
        var vatAmount = isVatApplied ? Math.Round(taxableSubtotal * (vatRate / 100.00m), 2, MidpointRounding.AwayFromZero) : 0.00m;
        var grandTotal = taxableSubtotal + vatAmount;

        _dbContext.QuotationItems.RemoveRange(quotation.Items);
        quotation.Items = processedItems;
        quotation.Subtotal = grossSubtotal;
        quotation.DiscountAmount = discountAmount;
        quotation.TaxableSubtotal = taxableSubtotal;
        quotation.IsVatApplied = isVatApplied;
        quotation.VatRate = vatRate;
        quotation.VatAmount = vatAmount;
        quotation.GrandTotal = grandTotal;

        if (request.ValidityDays > 0)
        {
            quotation.ValidUntil = quotation.CreatedAt.AddDays(request.ValidityDays);
        }

        if (request.PaymentTerms != null) quotation.PaymentTerms = request.PaymentTerms;
        if (request.WarrantyDuration.HasValue && request.WarrantyDuration.Value >= 0) quotation.WarrantyDuration = request.WarrantyDuration.Value;
        if (request.WarrantyUnit != null) quotation.WarrantyUnit = request.WarrantyUnit;
        if (request.WarrantyDescription != null) quotation.WarrantyDescription = request.WarrantyDescription;
        if (request.ScopeSummary != null) quotation.ScopeSummary = request.ScopeSummary;
        if (request.Notes != null) quotation.Notes = request.Notes;
        if (request.PreparedByStaffId.HasValue) quotation.PreparedByStaffId = request.PreparedByStaffId.Value;
        if (request.ReviewedByStaffId.HasValue) quotation.ReviewedByStaffId = request.ReviewedByStaffId.Value;
        if (request.ApprovedByStaffId.HasValue) quotation.ApprovedByStaffId = request.ApprovedByStaffId.Value;

        quotation.UpdatedAt = DateTime.UtcNow;

        // Synchronize linked draft invoice if present
        var draftInvoice = linkedInvoices.FirstOrDefault(i => i.Status == InvoiceStatus.Draft && i.FinalizedAt == null);
        if (draftInvoice != null)
        {
            _dbContext.InvoiceItems.RemoveRange(draftInvoice.Items);
            var newInvoiceItems = processedItems.Select(qi => new InvoiceItem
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

        var performerName = _currentUserService.Username ?? "Administrator";
        var performerId = _currentUserService.UserId ?? 1;
        var diffSummary = $"Total: AED {oldGrandTotal:N2} → AED {grandTotal:N2}, Line Items: {processedItems.Count}";

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "Quotation",
            EntityId = quotation.Id,
            Action = $"Quotation {quotation.QuotationNumber} updated by {performerName}. ({diffSummary})",
            PerformedByUserId = performerId,
            CreatedAt = DateTime.UtcNow
        });

        if (quotation.ServiceRequestId.HasValue)
        {
            _dbContext.AuditLogs.Add(new AuditLog
            {
                EntityName = "ServiceRequest",
                EntityId = quotation.ServiceRequestId.Value,
                Action = $"Quotation {quotation.QuotationNumber} updated by {performerName}. ({diffSummary})",
                PerformedByUserId = performerId,
                CreatedAt = DateTime.UtcNow
            });
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        var revNum = CalculateRevisionNumber(quotation);
        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        var validityDays = request.ValidityDays > 0 ? request.ValidityDays : 30;
        return Result.Success(MapToDto(quotation, quotation.ServiceRequest, quotation.ServiceRequest?.Customer, quotation.ServiceRequest?.Customer?.Company, primaryCompany, validityDays, quotation.Notes, revNum));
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
        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        return Result.Success(MapToDto(quotation, quotation.ServiceRequest, quotation.ServiceRequest?.Customer, quotation.ServiceRequest?.Customer?.Company, primaryCompany, validityDays: 30, notes: quotation.Notes, revNum));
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

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);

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

        return Result.Success(MapToDto(revisedQuotation, originalQuotation.ServiceRequest, originalQuotation.ServiceRequest?.Customer, originalQuotation.ServiceRequest?.Customer?.Company, primaryCompany, validityDays, revisedQuotation.Notes, nextRevisionNumber));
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
        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        return Result.Success(MapToDto(quotation, quotation.ServiceRequest, quotation.ServiceRequest?.Customer, quotation.ServiceRequest?.Customer?.Company, primaryCompany, validityDays: 30, notes: quotation.Notes, revNum));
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
                ItemName = isLabor ? "Labor Charge" : (!string.IsNullOrWhiteSpace(dto.ItemName) ? dto.ItemName : dto.ItemDescription),
                ItemDescription = dto.ItemDescription,
                Brand = dto.Brand,
                Model = dto.Model,
                Unit = isLabor ? "SRV" : (!string.IsNullOrWhiteSpace(dto.Unit) ? dto.Unit.ToUpper().Trim() : "PCS"),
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

    private static QuotationDto MapToDto(Quotation q, ServiceRequest? sr, Customer? customer, Company? clientCompany, Company? primaryCompany, int validityDays, string? notes, int revisionNumber)
    {
        var customerName = q.CustomerNameSnapshot ?? sr?.ContactPerson ?? (customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : (sr?.BusinessName ?? "Commercial Client"));
        var companyName = q.CompanyNameSnapshot ?? sr?.BusinessName ?? clientCompany?.CompanyName ?? customer?.Company?.CompanyName;
        var companyId = clientCompany?.Id ?? customer?.CompanyId;

        var isCommercial = q.QuotationType == QuotationType.Commercial;
        var leadEng = isCommercial ? string.Empty : (sr?.AssignedStaffMember?.StaffName ?? q.TechnicianNameSnapshot ?? "Unassigned");

        // Master Company Signatory & Corporate Identity (from authoritative MAGNAVOLT Primary Company)
        var compSignatory = primaryCompany != null && primaryCompany.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(primaryCompany.ManagerName) ? primaryCompany.ManagerName : primaryCompany.OwnerName)
            : (!string.IsNullOrWhiteSpace(primaryCompany?.OwnerName) ? primaryCompany.OwnerName : primaryCompany?.ManagerName);

        var compSignatoryRole = primaryCompany != null && primaryCompany.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(primaryCompany.ManagerDesignation) ? primaryCompany.ManagerDesignation : "General Manager")
            : (!string.IsNullOrWhiteSpace(primaryCompany?.OwnerDesignation) ? primaryCompany.OwnerDesignation : "Managing Director");

        var preparedName = q.PreparedByStaff?.StaffName ?? q.CreatedByName ?? "Administrator";
        var preparedRole = q.PreparedByStaff?.Expertise ?? (string.Equals(q.CreatedByName, "admin", StringComparison.OrdinalIgnoreCase) ? "Administrator" : string.Empty);
        var isAdminOverride = !isCommercial && (string.Equals(q.CreatedByName, "admin", StringComparison.OrdinalIgnoreCase) || string.Equals(preparedRole, "Administrator", StringComparison.OrdinalIgnoreCase));
        var reviewedName = q.ReviewedByStaff?.StaffName ?? string.Empty;
        var reviewedRole = q.ReviewedByStaff?.Expertise;
        var approverFromSignatory = !string.IsNullOrWhiteSpace(q.SignatoryName) && !q.SignatoryName.Equals("Mohammed Al-Amri", StringComparison.OrdinalIgnoreCase) && !q.SignatoryName.Equals("Authorized Representative", StringComparison.OrdinalIgnoreCase)
            ? q.SignatoryName
            : null;

        var approvedName = q.ApprovedByName 
            ?? q.ApprovedByStaff?.StaffName 
            ?? approverFromSignatory 
            ?? (!string.IsNullOrWhiteSpace(compSignatory) && !compSignatory.Equals("Mohammed Al-Amri", StringComparison.OrdinalIgnoreCase) && !compSignatory.Equals("Authorized Representative", StringComparison.OrdinalIgnoreCase) ? compSignatory : "BASHEER MUKKUVACHERI");

        var approvedRole = q.ApprovedByStaff?.Expertise 
            ?? (!string.IsNullOrWhiteSpace(q.SignatoryDesignation) && !q.SignatoryDesignation.Equals("Management", StringComparison.OrdinalIgnoreCase) ? q.SignatoryDesignation : (!string.IsNullOrWhiteSpace(compSignatoryRole) && !compSignatoryRole.Equals("Management", StringComparison.OrdinalIgnoreCase) ? compSignatoryRole : "Managing Director"));

        var itemDtos = q.Items?.OrderBy(i => i.SortOrder).Select(i =>
        {
            var isLabor = i.PartId == null && (
                string.Equals(i.Unit, "SRV", StringComparison.OrdinalIgnoreCase) ||
                string.Equals(i.Unit, "SVC", StringComparison.OrdinalIgnoreCase) ||
                string.Equals(i.Unit, "LABOR", StringComparison.OrdinalIgnoreCase) ||
                string.Equals(i.ItemName, "Labor Charge", StringComparison.OrdinalIgnoreCase) ||
                string.Equals(i.ItemName, "Labor / Service", StringComparison.OrdinalIgnoreCase) ||
                (!string.IsNullOrWhiteSpace(q.ServiceRequest?.RecommendedScope) && string.Equals(i.ItemDescription?.Trim(), q.ServiceRequest.RecommendedScope.Trim(), StringComparison.OrdinalIgnoreCase)) ||
                i.ItemDescription.Contains("Labor", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Service", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Repair", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Overhaul", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Diagnostic", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Calibration", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Inspection", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Replacement &", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Installation", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Scope", StringComparison.OrdinalIgnoreCase) ||
                i.ItemDescription.Contains("Work", StringComparison.OrdinalIgnoreCase)
            );

            var itemType = isLabor ? "Labor" : (!string.IsNullOrWhiteSpace(i.ItemName) && !string.Equals(i.ItemName, "Labor Charge", StringComparison.OrdinalIgnoreCase) || i.Brand != null || i.Model != null ? "Product" : "Part");

            return new QuotationItemDto(
                i.Id,
                i.PartId,
                i.ItemDescription,
                i.Quantity > 0 ? i.Quantity : 1,
                i.UnitPrice > 0 ? i.UnitPrice : i.TotalPrice,
                i.TotalPrice,
                itemType,
                isLabor ? i.TotalPrice : null,
                i.ItemName,
                i.Brand,
                i.Model,
                !string.IsNullOrWhiteSpace(i.Unit) ? i.Unit : (isLabor ? "SRV" : "PCS"),
                i.DiscountAmount,
                i.SortOrder
            );
        }).ToList() ?? new List<QuotationItemDto>();

        var customerEmail = q.CustomerEmailSnapshot ?? customer?.Email;
        var customerTrn = q.CustomerTrnSnapshot ?? customer?.Company?.TrnNumber;
        
        // Authoritative MAGNAVOLT Issuer Metadata from Primary Company
        var compTrn = primaryCompany?.TrnNumber ?? string.Empty;
        var tradeLic = primaryCompany?.TradeLicenseNumber ?? "CN-6650361";
        var compAddr = primaryCompany?.Address ?? "Musaffah 32, Abu Dhabi, United Arab Emirates";
        var compPhone = primaryCompany?.ContactPhone ?? "+971 55 962 0032";

        return new QuotationDto(
            q.Id,
            q.QuotationNumber,
            revisionNumber,
            q.ParentQuotationId,
            q.ServiceRequestId,
            sr?.CustomerId ?? q.CustomerId ?? customer?.Id,
            customerName,
            companyId,
            companyName,
            q.Subtotal,
            q.DiscountAmount,
            q.GrandTotal,
            q.Status,
            q.CreatedAt.AddDays(validityDays),
            q.PaymentTerms ?? string.Empty,
            q.WarrantyDuration,
            !string.IsNullOrWhiteSpace(q.WarrantyUnit) ? q.WarrantyUnit : (q.WarrantyDuration > 0 ? "Days" : string.Empty),
            q.WarrantyDescription ?? string.Empty,
            q.ScopeSummary ?? sr?.ProblemDescription ?? q.ProjectName ?? "Commercial proposal",
            leadEng,
            q.PreparedByStaffId,
            preparedName,
            preparedRole ?? string.Empty,
            q.ReviewedByStaffId,
            reviewedName,
            reviewedRole ?? string.Empty,
            q.ApprovedByStaffId,
            approvedName,
            approvedRole ?? string.Empty,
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
            q.ServiceAddressSnapshot ?? sr?.ServiceAddress ?? clientCompany?.Address,
            q.EquipmentSummarySnapshot ?? (sr?.Equipment != null ? $"{sr.Equipment.Brand} {sr.Equipment.Model} ({sr.Equipment.SerialNumber})" : (!string.IsNullOrWhiteSpace(sr?.EquipmentType) ? $"{sr.EquipmentType} {sr.EquipmentModel}".Trim() : null)),
            q.DiagnosticFindingsSnapshot ?? sr?.DiagnosticFindings,
            q.RecommendedScopeSnapshot ?? sr?.RecommendedScope,
            q.CreatedByUserId,
            q.CreatedByName,
            q.ApprovedByUserId,
            q.ApprovedByName,
            q.ApprovedAt,
            q.SignatoryName ?? (!string.IsNullOrWhiteSpace(compSignatory) && !compSignatory.Equals("Mohammed Al-Amri", StringComparison.OrdinalIgnoreCase) && !compSignatory.Equals("Authorized Representative", StringComparison.OrdinalIgnoreCase) ? compSignatory : "BASHEER MUKKUVACHERI"),
            q.SignatoryDesignation ?? (!string.IsNullOrWhiteSpace(compSignatoryRole) && !compSignatoryRole.Equals("Management", StringComparison.OrdinalIgnoreCase) ? compSignatoryRole : "Managing Director"),
            compTrn,
            tradeLic,
            compAddr,
            compPhone,
            q.QuotationType,
            q.ProjectName,
            q.CustomerReference,
            q.AttentionTo,
            q.DeliveryTerms,
            q.DeliveryTimeline,
            q.InstallationScope,
            q.Exclusions,
            q.GeneralTerms,
            q.AdditionalCharges,
            q.AdditionalChargesDescription,
            isAdminOverride
        );
    }

    private async Task<Company> GetPrimaryCompanyAsync(CancellationToken cancellationToken)
    {
        var company = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        if (company != null)
            return company;

        return new Company
        {
            Id = 1,
            CompanyName = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            Address = "Musaffah 32, Abu Dhabi, United Arab Emirates",
            City = "Abu Dhabi",
            ContactPhone = "+971 55 962 0032",
            ContactEmail = "info@magnavoltuae.com",
            Website = "magnavoltuae.com",
            TradeLicenseNumber = "CN-6650361",
            TrnNumber = "",
            BankName = "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)",
            BankAccountName = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            Iban = "AE48 0260 0000 1234 5678 901",
            SwiftCode = "CBDUAE2X"
        };
    }
}
