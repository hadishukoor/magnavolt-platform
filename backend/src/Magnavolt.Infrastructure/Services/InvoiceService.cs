using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Invoices;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class InvoiceService : IInvoiceService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;
    private readonly INotificationService _notificationService;
    private readonly IDocumentSequenceService _documentSequenceService;

    public InvoiceService(
        MagnavoltDbContext dbContext,
        ICurrentUserService currentUserService,
        INotificationService notificationService,
        IDocumentSequenceService documentSequenceService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
        _notificationService = notificationService;
        _documentSequenceService = documentSequenceService;
    }

    public async Task<Result<InvoiceDto>> CreateFromQuotationAsync(CreateInvoiceDto request, CancellationToken cancellationToken = default)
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
            .FirstOrDefaultAsync(q => q.Id == request.QuotationId, cancellationToken);

        if (quotation is null)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.QuotationNotFound", $"Quotation with ID {request.QuotationId} was not found."));
        }

        // Tenancy / IDOR check for Technician role
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAuthorized = (quotation.ServiceRequest != null && (quotation.ServiceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId || (quotation.ServiceRequest.AssignedStaffMember != null && quotation.ServiceRequest.AssignedStaffMember.UserId == _currentUserService.UserId)))
                            || quotation.PreparedByStaffId == _currentUserService.StaffMemberId;
            if (!isAuthorized)
            {
                return Result.Failure<InvoiceDto>(new Error("Auth.Forbidden", "You are not authorized to convert this quotation to an invoice."));
            }
        }

        // 1. Quotation Validity & Active Revision Guard
        if (quotation.Status == QuotationStatus.Rejected)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.QuotationRejected", "Cannot generate an invoice from a rejected quotation."));
        }

        if (quotation.Status == QuotationStatus.Revised)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.CannotInvoiceSupersededQuotation", "Cannot generate an invoice from a superseded quotation revision. Please invoice the latest active revision."));
        }

        var isQuotationInvoicable = quotation.Status == QuotationStatus.Sent || quotation.Status == QuotationStatus.Draft || quotation.Status == QuotationStatus.Approved || quotation.Status == QuotationStatus.Invoiced;
        if (!isQuotationInvoicable)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.InvalidQuotationStatus", $"Quotation {quotation.QuotationNumber} has an invalid status ({quotation.Status}) and cannot be converted into an invoice."));
        }

        // 2. Zero-Item Guard
        if (quotation.Items is null || quotation.Items.Count == 0)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.EmptyQuotationItems", "Cannot generate an invoice for a quotation with no items."));
        }

        // 3. 1-to-1 Conversion Guard: 1 invoice per quotation and 1 invoice per Service Request
        var alreadyInvoiced = await _dbContext.Invoices
            .AnyAsync(i => i.QuotationId == quotation.Id && i.Status != InvoiceStatus.Cancelled, cancellationToken);

        if (alreadyInvoiced)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.AlreadyInvoiced", "An invoice has already been generated for this quotation."));
        }

        if (quotation.ServiceRequestId.HasValue)
        {
            var alreadyInvoicedSr = await _dbContext.Invoices
                .AnyAsync(i => i.ServiceRequestId == quotation.ServiceRequestId.Value && i.Status != InvoiceStatus.Cancelled, cancellationToken);

            if (alreadyInvoicedSr)
            {
                return Result.Failure<InvoiceDto>(new Error("Invoice.AlreadyInvoiced", "A final invoice has already been generated for this service request."));
            }
        }

        var currentYear = DateTime.UtcNow.Year;
        var invoiceNumber = await _documentSequenceService.GetNextInvoiceNumberAsync(currentYear, cancellationToken);

        var issuedAt = DateTime.UtcNow;
        var dueDate = request.DueDate ?? issuedAt.AddDays(30);
        var paymentTerms = !string.IsNullOrWhiteSpace(request.PaymentTerms) ? request.PaymentTerms : quotation.PaymentTerms;

        // 4. Immutable Permanent Snapshot from Quotation to Invoice
        var invoiceItems = quotation.Items.Select(qi => new InvoiceItem
        {
            PartId = qi.PartId,
            ItemDescription = qi.ItemDescription,
            Quantity = qi.Quantity,
            UnitPrice = qi.UnitPrice,
            TotalPrice = qi.TotalPrice
        }).ToList();

        var customerNameSnap = quotation.CustomerNameSnapshot ?? quotation.ServiceRequest?.ContactPerson ?? (quotation.ServiceRequest?.Customer != null ? $"{quotation.ServiceRequest.Customer.FirstName} {quotation.ServiceRequest.Customer.LastName}".Trim() : quotation.ServiceRequest?.BusinessName);
        var companyNameSnap = quotation.CompanyNameSnapshot ?? quotation.ServiceRequest?.BusinessName ?? quotation.ServiceRequest?.Customer?.Company?.CompanyName;
        var phoneSnap = quotation.PhoneSnapshot ?? quotation.ServiceRequest?.CustomerPhone ?? quotation.ServiceRequest?.Customer?.Phone;
        var addressSnap = quotation.ServiceAddressSnapshot ?? quotation.ServiceRequest?.ServiceAddress ?? quotation.ServiceRequest?.Customer?.Company?.Address;
        var equipSnap = quotation.EquipmentSummarySnapshot ?? (quotation.ServiceRequest?.Equipment != null 
            ? $"{quotation.ServiceRequest.Equipment.Brand} {quotation.ServiceRequest.Equipment.Model} ({quotation.ServiceRequest.Equipment.SerialNumber})" 
            : (!string.IsNullOrWhiteSpace(quotation.ServiceRequest?.EquipmentType) ? $"{quotation.ServiceRequest.EquipmentType} {quotation.ServiceRequest.EquipmentModel}".Trim() : null));
        var techSnap = quotation.TechnicianNameSnapshot ?? quotation.ServiceRequest?.AssignedStaffMember?.StaffName;

        var isTechnician = _currentUserService.IsAuthenticated && _currentUserService.IsTechnician;
        string createdByName;
        long? createdByUserId = _currentUserService.UserId;
        long? preparedByStaffId = request.PreparedByStaffId;

        if (isTechnician)
        {
            var techStaff = await _dbContext.StaffMembers.AsNoTracking().FirstOrDefaultAsync(s => s.Id == _currentUserService.StaffMemberId || s.UserId == _currentUserService.UserId, cancellationToken);
            createdByName = techStaff?.StaffName ?? _currentUserService.Username ?? "Technician";
            preparedByStaffId = techStaff?.Id ?? request.PreparedByStaffId;
        }
        else
        {
            var adminUser = createdByUserId.HasValue
                ? await _dbContext.Users.Include(u => u.StaffMember).AsNoTracking().FirstOrDefaultAsync(u => u.Id == createdByUserId.Value, cancellationToken)
                : null;
            createdByName = adminUser?.StaffMember?.StaffName ?? _currentUserService.Username ?? "Administrator";
        }

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);

        const string signatoryName = "Admin";
        const string signatoryDesignation = "";

        var approvedByUserId = quotation.ApprovedByUserId ?? (!isTechnician ? createdByUserId : (long?)null);
        var approvedByName = "Admin";
        var approvedAt = quotation.ApprovedAt ?? issuedAt;
        var customerId = quotation.CustomerId ?? quotation.ServiceRequest?.CustomerId;
        var companyId = quotation.ServiceRequest?.Customer?.CompanyId ?? quotation.Customer?.CompanyId;

        var invoice = new Invoice
        {
            InvoiceNumber = invoiceNumber,
            QuotationId = quotation.Id,
            ServiceRequestId = quotation.ServiceRequestId,
            CustomerId = customerId,
            CompanyId = companyId,
            InvoiceType = quotation.QuotationType == QuotationType.Commercial ? InvoiceType.Commercial : InvoiceType.Standard,
            Status = InvoiceStatus.Issued,
            PaymentTerms = paymentTerms,
            CurrencyCode = quotation.CurrencyCode ?? "AED",
            Subtotal = quotation.Subtotal,
            DiscountAmount = quotation.DiscountAmount,
            TaxableSubtotal = quotation.TaxableSubtotal,
            IsVatApplied = quotation.IsVatApplied,
            VatRate = quotation.VatRate,
            VatAmount = quotation.VatAmount,
            GrandTotal = quotation.GrandTotal,
            AmountPaid = 0.00m,
            BalanceDue = quotation.GrandTotal,
            IssuedAt = issuedAt,
            DueDate = dueDate,
            WarrantyDuration = quotation.WarrantyDuration,
            WarrantyUnit = !string.IsNullOrWhiteSpace(quotation.WarrantyUnit) ? quotation.WarrantyUnit : (quotation.WarrantyDuration > 0 ? "Days" : string.Empty),
            WarrantyDescription = quotation.WarrantyDescription ?? string.Empty,
            ScopeSummary = quotation.ScopeSummary ?? quotation.ServiceRequest?.ProblemDescription ?? "Service Invoice",
            Notes = quotation.Notes,

            // Dynamic Authenticated Actor Tracking
            CreatedByUserId = createdByUserId,
            CreatedByName = createdByName,
            IssuedByUserId = createdByUserId,
            IssuedByName = createdByName,
            PreparedByStaffId = preparedByStaffId,
            ApprovedByUserId = approvedByUserId,
            ApprovedByName = approvedByName,
            ApprovedAt = approvedAt,
            SignatoryName = signatoryName,
            SignatoryDesignation = signatoryDesignation,

            // Permanent Service Request Snapshot
            CustomerNameSnapshot = customerNameSnap,
            CompanyNameSnapshot = companyNameSnap,
            PhoneSnapshot = phoneSnap,
            ServiceAddressSnapshot = addressSnap,
            EquipmentSummarySnapshot = equipSnap,
            TechnicianNameSnapshot = techSnap,

            ReviewedByStaffId = request.ReviewedByStaffId ?? quotation.ReviewedByStaffId,
            ApprovedByStaffId = request.ApprovedByStaffId ?? quotation.ApprovedByStaffId,
            HasBankOverride = request.HasBankOverride ?? false,
            OverrideBankName = request.OverrideBankName,
            OverrideBankAccountName = request.OverrideBankAccountName,
            OverrideIban = request.OverrideIban,
            OverrideSwiftCode = request.OverrideSwiftCode,
            CreatedAt = issuedAt,
            Items = invoiceItems
        };

        _dbContext.Invoices.Add(invoice);
        quotation.Status = QuotationStatus.Invoiced;

        // Atomically complete the originating Service Request if linked
        if (quotation.ServiceRequest != null)
        {
            quotation.ServiceRequest.Status = ServiceRequestStatus.Completed;
            quotation.ServiceRequest.ClosedAt = DateTime.UtcNow;

            if (quotation.ServiceRequest.EquipmentId.HasValue)
            {
                var historyExists = await _dbContext.EquipmentServiceHistories
                    .AnyAsync(esh => esh.ServiceRequestId == quotation.ServiceRequest.Id, cancellationToken);

                if (!historyExists)
                {
                    var serviceHistory = new EquipmentServiceHistory
                    {
                        EquipmentId = quotation.ServiceRequest.EquipmentId.Value,
                        ServiceRequestId = quotation.ServiceRequest.Id,
                        PerformedByUserId = _currentUserService.UserId ?? 1,
                        VisitDate = DateTime.UtcNow,
                        WorkSummary = !string.IsNullOrWhiteSpace(quotation.ScopeSummary) ? quotation.ScopeSummary : $"Final commercial tax invoice {invoiceNumber} issued from quotation {quotation.QuotationNumber}."
                    };
                    _dbContext.EquipmentServiceHistories.Add(serviceHistory);
                }
            }
        }

        // Audit Trail
        var auditLog = new AuditLog
        {
            EntityName = "Invoice",
            EntityId = invoice.Id,
            Action = $"Invoice {invoiceNumber} created from Quotation {quotation.QuotationNumber} for Service Request {quotation.ServiceRequest?.ReferenceCode} with total AED {quotation.GrandTotal:F2} by {_currentUserService.Username ?? "Administrator"}.",
            PerformedByUserId = _currentUserService.UserId,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        // Persistent Notification for Assigned Technician
        if (quotation.ServiceRequest?.AssignedStaffMember?.UserId.HasValue == true)
        {
            await _notificationService.CreateNotificationForUserAsync(
                quotation.ServiceRequest.AssignedStaffMember.UserId.Value,
                "InvoiceIssued",
                "💰 Invoice Issued",
                $"Invoice {invoiceNumber} (AED {quotation.GrandTotal:F2}) has been issued for your service request {quotation.ServiceRequest.ReferenceCode}.",
                "Invoice",
                invoice.Id,
                cancellationToken);
        }

        return Result.Success(MapToDto(invoice, primaryCompany));
    }

    public async Task<Result<InvoiceDto>> CreateCommercialInvoiceAsync(CreateCommercialInvoiceDto request, CancellationToken cancellationToken = default)
    {
        // 1. RBAC Guard: Only Admins can create commercial invoices
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            return Result.Failure<InvoiceDto>(new Error("Auth.Forbidden", "Technicians are not authorized to create commercial invoices."));
        }

        // 2. Validate Items
        if (request.Items is null || request.Items.Count == 0)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.EmptyItems", "Commercial invoice must contain at least one line item."));
        }

        // 3. Resolve Customer / Company
        Customer? customer = null;
        if (request.CustomerId.HasValue)
        {
            customer = await _dbContext.Customers
                .Include(c => c.Company)
                .FirstOrDefaultAsync(c => c.Id == request.CustomerId.Value, cancellationToken);
        }

        var customerName = customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : request.CustomerName;
        if (string.IsNullOrWhiteSpace(customerName) && string.IsNullOrWhiteSpace(request.CompanyName))
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.MissingCustomer", "Customer name or company name is required."));
        }

        // 4. Calculate Financials
        decimal grossSubtotal = 0.00m;
        var invoiceItems = new List<InvoiceItem>();

        foreach (var item in request.Items)
        {
            if (string.IsNullOrWhiteSpace(item.ItemName) && string.IsNullOrWhiteSpace(item.ItemDescription))
            {
                return Result.Failure<InvoiceDto>(new Error("Invoice.InvalidItem", "Each line item must have a name or description."));
            }

            var qty = Math.Max(1, item.Quantity);
            var unitPrice = Math.Max(0.00m, item.UnitPriceAed);
            var lineDiscount = Math.Max(0.00m, item.DiscountAmountAed);
            var lineTotal = Math.Max(0.00m, (qty * unitPrice) - lineDiscount);
            grossSubtotal += lineTotal;

            var title = !string.IsNullOrWhiteSpace(item.ItemName) ? item.ItemName.Trim() : item.ItemDescription.Trim();
            var specs = new[] { item.Brand, item.Model }.Where(s => !string.IsNullOrWhiteSpace(s)).ToList();
            var specText = specs.Any() ? $" [{string.Join(" / ", specs)}]" : string.Empty;
            var fullDesc = !string.IsNullOrWhiteSpace(item.ItemDescription) && item.ItemDescription != item.ItemName
                ? $"{title}{specText} - {item.ItemDescription.Trim()}"
                : $"{title}{specText}";

            invoiceItems.Add(new InvoiceItem
            {
                PartId = item.PartId,
                ItemDescription = fullDesc,
                Quantity = qty,
                UnitPrice = unitPrice,
                TotalPrice = lineTotal
            });
        }

        var overallDiscount = Math.Max(0.00m, request.DiscountAmountAed);
        if (overallDiscount > grossSubtotal)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.InvalidDiscount", "Discount amount cannot exceed items subtotal."));
        }

        var additionalCharges = Math.Max(0.00m, request.AdditionalChargesAed);
        var taxableSubtotal = Math.Max(0.00m, (grossSubtotal - overallDiscount) + additionalCharges);

        var isVatApplied = request.IsVatApplied;
        var vatRate = request.VatRate ?? 5.00m;
        var vatAmount = isVatApplied ? Math.Round(taxableSubtotal * (vatRate / 100.00m), 2, MidpointRounding.AwayFromZero) : 0.00m;
        var grandTotal = taxableSubtotal + vatAmount;

        // 5. Sequence Numbering: Unified FTA continuous sequence INV-YYYY-XXXX
        var currentYear = DateTime.UtcNow.Year;
        var invoiceNumber = await _documentSequenceService.GetNextInvoiceNumberAsync(currentYear, cancellationToken);

        var issuedAt = request.InvoiceDate ?? DateTime.UtcNow;
        var dueDate = request.DueDate ?? issuedAt.AddDays(30);
        var paymentTerms = !string.IsNullOrWhiteSpace(request.PaymentTerms) ? request.PaymentTerms : "Net 30 Days";

        var creatorUserId = _currentUserService.UserId;
        var creatorUser = creatorUserId.HasValue
            ? await _dbContext.Users.Include(u => u.StaffMember).AsNoTracking().FirstOrDefaultAsync(u => u.Id == creatorUserId.Value, cancellationToken)
            : null;
        var creatorName = creatorUser?.StaffMember?.StaffName ?? _currentUserService.Username ?? "Administrator";

        var invoice = new Invoice
        {
            InvoiceNumber = invoiceNumber,
            QuotationId = null,
            ServiceRequestId = null,
            CustomerId = customer?.Id,
            CompanyId = customer?.CompanyId,
            InvoiceType = InvoiceType.Commercial,
            Status = InvoiceStatus.Issued,
            PaymentTerms = paymentTerms,
            CurrencyCode = "AED",
            Subtotal = grossSubtotal,
            DiscountAmount = overallDiscount,
            TaxableSubtotal = taxableSubtotal,
            IsVatApplied = isVatApplied,
            VatRate = vatRate,
            VatAmount = vatAmount,
            GrandTotal = grandTotal,
            AmountPaid = 0.00m,
            BalanceDue = grandTotal,
            IssuedAt = issuedAt,
            DueDate = dueDate,
            ScopeSummary = !string.IsNullOrWhiteSpace(request.ProjectName) ? request.ProjectName : "Commercial Equipment & Product Supply",
            Notes = request.Notes,

            CreatedByUserId = creatorUserId,
            CreatedByName = creatorName,
            IssuedByUserId = creatorUserId,
            IssuedByName = creatorName,
            PreparedByStaffId = request.PreparedByStaffId ?? creatorUser?.StaffMember?.Id,
            ApprovedByUserId = creatorUserId,
            ApprovedByName = "Admin",
            ApprovedAt = issuedAt,
            SignatoryName = "Admin",
            SignatoryDesignation = "",

            CustomerNameSnapshot = customerName,
            CompanyNameSnapshot = customer?.Company?.CompanyName ?? request.CompanyName,
            PhoneSnapshot = customer?.Phone ?? request.CustomerPhone,
            ServiceAddressSnapshot = request.ServiceAddress ?? customer?.Company?.Address,

            ReviewedByStaffId = request.ReviewedByStaffId,
            ApprovedByStaffId = request.ApprovedByStaffId,
            HasBankOverride = request.HasBankOverride ?? false,
            OverrideBankName = request.OverrideBankName,
            OverrideBankAccountName = request.OverrideBankAccountName,
            OverrideIban = request.OverrideIban,
            OverrideSwiftCode = request.OverrideSwiftCode,
            CreatedAt = issuedAt,
            Items = invoiceItems
        };

        _dbContext.Invoices.Add(invoice);

        // Reconcile inventory stock deduction for commercial invoice line items (P2-5)
        foreach (var item in invoiceItems.Where(i => i.PartId.HasValue))
        {
            var part = await _dbContext.Parts.FirstOrDefaultAsync(p => p.Id == item.PartId!.Value, cancellationToken);
            if (part != null)
            {
                var oldStock = part.StockQuantity;
                part.StockQuantity = Math.Max(0, part.StockQuantity - item.Quantity);
                part.StockStatus = part.StockQuantity > 0 ? PartStockStatus.InStock : PartStockStatus.OutOfStock;
                part.UpdatedAt = DateTime.UtcNow;

                _dbContext.StockMovements.Add(new StockMovement
                {
                    PartId = part.Id,
                    MovementType = "CommercialInvoiceDeduction",
                    QuantityBefore = oldStock,
                    QuantityDelta = -item.Quantity,
                    QuantityAfter = part.StockQuantity,
                    ReferenceType = "Invoice",
                    ReferenceCode = invoice.InvoiceNumber,
                    Reason = $"Commercial Invoice deduction for {invoice.InvoiceNumber}",
                    PerformedByUserId = creatorUserId,
                    PerformedByUserName = creatorName,
                    CreatedAt = DateTime.UtcNow
                });
            }
        }

        var auditLog = new AuditLog
        {
            EntityName = "Invoice",
            EntityId = 0,
            Action = "CreateCommercial",
            PerformedByUserId = creatorUserId,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);
        auditLog.EntityId = invoice.Id;
        await _dbContext.SaveChangesAsync(cancellationToken);

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        return Result.Success(MapToDto(invoice, primaryCompany));
    }

    public async Task<Result<InvoiceDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
            .AsNoTracking()
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
                        .ThenInclude(c => c.Company)
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Equipment)
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Equipment)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(i => i.Customer)
                .ThenInclude(c => c.Company)
            .Include(i => i.Company)
            .Include(i => i.PreparedByStaff)
            .Include(i => i.ReviewedByStaff)
            .Include(i => i.ApprovedByStaff)
            .Include(i => i.Items)
            .Include(i => i.Payments)
            .FirstOrDefaultAsync(i => i.Id == id, cancellationToken);

        if (invoice is null)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.NotFound", $"Invoice with ID {id} was not found."));
        }

        // Tenancy / IDOR check for Technician role
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAuthorized = (invoice.ServiceRequest != null && (invoice.ServiceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId || (invoice.ServiceRequest.AssignedStaffMember != null && invoice.ServiceRequest.AssignedStaffMember.UserId == _currentUserService.UserId)))
                            || (invoice.Quotation != null && invoice.Quotation.ServiceRequest != null && (invoice.Quotation.ServiceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId || (invoice.Quotation.ServiceRequest.AssignedStaffMember != null && invoice.Quotation.ServiceRequest.AssignedStaffMember.UserId == _currentUserService.UserId)))
                            || invoice.PreparedByStaffId == _currentUserService.StaffMemberId;
            if (!isAuthorized)
            {
                return Result.Failure<InvoiceDto>(new Error("Auth.Forbidden", "You are not authorized to view this invoice."));
            }
        }

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        return Result.Success(MapToDto(invoice, primaryCompany));
    }

    public async Task<Result<IReadOnlyList<InvoiceDto>>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        IQueryable<Invoice> query = _dbContext.Invoices
            .AsNoTracking()
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
                        .ThenInclude(c => c.Company)
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Equipment)
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Equipment)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(i => i.PreparedByStaff)
            .Include(i => i.ReviewedByStaff)
            .Include(i => i.ApprovedByStaff)
            .Include(i => i.Items)
            .Include(i => i.Payments);

        // Tenancy filtering for Technician role
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var techStaffId = _currentUserService.StaffMemberId;
            var techUserId = _currentUserService.UserId;
            query = query.Where(i => (techStaffId != null && i.ServiceRequest != null && i.ServiceRequest.AssignedStaffMemberId == techStaffId)
                                  || (techUserId != null && i.ServiceRequest != null && i.ServiceRequest.AssignedStaffMember != null && i.ServiceRequest.AssignedStaffMember.UserId == techUserId)
                                  || (techStaffId != null && i.Quotation != null && i.Quotation.ServiceRequest != null && i.Quotation.ServiceRequest.AssignedStaffMemberId == techStaffId)
                                  || (techUserId != null && i.Quotation != null && i.Quotation.ServiceRequest != null && i.Quotation.ServiceRequest.AssignedStaffMember != null && i.Quotation.ServiceRequest.AssignedStaffMember.UserId == techUserId)
                                  || (techStaffId != null && i.PreparedByStaffId == techStaffId));
        }

        var invoices = await query
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync(cancellationToken);

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        var dtos = invoices.Select(i => MapToDto(i, primaryCompany)).ToList();

        return Result.Success<IReadOnlyList<InvoiceDto>>(dtos);
    }

    public async Task<Result<InvoiceDto>> UpdateStatusAsync(long id, UpdateInvoiceStatusDto request, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
                        .ThenInclude(c => c.Company)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(i => i.PreparedByStaff)
            .Include(i => i.ReviewedByStaff)
            .Include(i => i.ApprovedByStaff)
            .Include(i => i.Items)
            .Include(i => i.Payments)
            .FirstOrDefaultAsync(i => i.Id == id, cancellationToken);

        if (invoice is null)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.NotFound", $"Invoice with ID {id} was not found."));
        }

        invoice.Status = request.Status;
        await _dbContext.SaveChangesAsync(cancellationToken);

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        return Result.Success(MapToDto(invoice, primaryCompany));
    }

    public async Task<Result<InvoiceDto>> UpdateCommercialAsync(long id, UpdateInvoiceCommercialDto request, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
                        .ThenInclude(c => c.Company)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(i => i.PreparedByStaff)
            .Include(i => i.ReviewedByStaff)
            .Include(i => i.ApprovedByStaff)
            .Include(i => i.Items)
            .Include(i => i.Payments)
            .FirstOrDefaultAsync(i => i.Id == id, cancellationToken);

        if (invoice is null)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.NotFound", $"Invoice with ID {id} was not found."));
        }

        if (invoice.FinalizedAt != null || invoice.Status == InvoiceStatus.Paid)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.Locked", "Finalized or paid invoices cannot be modified."));
        }

        if (request.Items != null && request.Items.Count > 0)
        {
            var itemValidation = await ValidateItemsAsync(request.Items, cancellationToken);
            if (itemValidation.IsFailure)
            {
                return Result.Failure<InvoiceDto>(itemValidation.Error);
            }

            _dbContext.InvoiceItems.RemoveRange(invoice.Items);
            var (grossSubtotal, items) = ProcessItems(request.Items);
            invoice.Items = items;
            invoice.Subtotal = grossSubtotal;
        }

        var discount = request.DiscountAmount ?? invoice.DiscountAmount;
        if (discount < 0) discount = 0m;
        if (discount > invoice.Subtotal)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.InvalidDiscount", "Discount amount cannot exceed the subtotal."));
        }
        invoice.DiscountAmount = discount;
        invoice.TaxableSubtotal = Math.Max(0.00m, invoice.Subtotal - discount);

        if (request.IsVatApplied.HasValue) invoice.IsVatApplied = request.IsVatApplied.Value;
        if (request.VatRate.HasValue)
        {
            if (request.VatRate.Value < 0 || request.VatRate.Value > 100)
            {
                return Result.Failure<InvoiceDto>(new Error("Invoice.InvalidVatRate", "VAT rate must be between 0% and 100%."));
            }
            invoice.VatRate = request.VatRate.Value;
        }

        invoice.VatAmount = invoice.IsVatApplied 
            ? Math.Round(invoice.TaxableSubtotal * (invoice.VatRate / 100.00m), 2, MidpointRounding.AwayFromZero)
            : 0.00m;
        invoice.GrandTotal = invoice.TaxableSubtotal + invoice.VatAmount;
        invoice.BalanceDue = Math.Max(0.00m, invoice.GrandTotal - invoice.AmountPaid);

        if (!string.IsNullOrWhiteSpace(request.PaymentTerms)) invoice.PaymentTerms = request.PaymentTerms;
        if (request.WarrantyDuration.HasValue && request.WarrantyDuration.Value > 0) invoice.WarrantyDuration = request.WarrantyDuration.Value;
        if (!string.IsNullOrWhiteSpace(request.WarrantyUnit)) invoice.WarrantyUnit = request.WarrantyUnit;
        if (!string.IsNullOrWhiteSpace(request.WarrantyDescription)) invoice.WarrantyDescription = request.WarrantyDescription;
        if (!string.IsNullOrWhiteSpace(request.ScopeSummary)) invoice.ScopeSummary = request.ScopeSummary;
        if (request.Notes != null) invoice.Notes = request.Notes;

        await _dbContext.SaveChangesAsync(cancellationToken);

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        return Result.Success(MapToDto(invoice, primaryCompany));
    }

    public async Task<Result<InvoiceDto>> FinalizeAsync(long id, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
                        .ThenInclude(c => c.Company)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(i => i.PreparedByStaff)
            .Include(i => i.ReviewedByStaff)
            .Include(i => i.ApprovedByStaff)
            .Include(i => i.Items)
            .Include(i => i.Payments)
            .FirstOrDefaultAsync(i => i.Id == id, cancellationToken);

        if (invoice is null)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.NotFound", $"Invoice with ID {id} was not found."));
        }

        invoice.FinalizedAt = DateTime.UtcNow;
        invoice.Status = InvoiceStatus.Issued;

        if (!invoice.ApprovedByUserId.HasValue)
        {
            invoice.ApprovedByUserId = _currentUserService.UserId;
            invoice.ApprovedByName = _currentUserService.Username ?? "Administrator";
            invoice.ApprovedAt = DateTime.UtcNow;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        return Result.Success(MapToDto(invoice, primaryCompany));
    }

    public async Task<Result<InvoiceDto>> RecordPaymentAsync(long id, CreateInvoicePaymentDto request, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
                        .ThenInclude(c => c.Company)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(i => i.PreparedByStaff)
            .Include(i => i.ReviewedByStaff)
            .Include(i => i.ApprovedByStaff)
            .Include(i => i.Items)
            .Include(i => i.Payments)
            .FirstOrDefaultAsync(i => i.Id == id, cancellationToken);

        if (invoice is null)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.NotFound", $"Invoice with ID {id} was not found."));
        }

        // Tenancy check for Technician
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAuthorized = (invoice.ServiceRequest != null && (invoice.ServiceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId || (invoice.ServiceRequest.AssignedStaffMember != null && invoice.ServiceRequest.AssignedStaffMember.UserId == _currentUserService.UserId)))
                            || (invoice.Quotation != null && invoice.Quotation.ServiceRequest != null && (invoice.Quotation.ServiceRequest.AssignedStaffMemberId == _currentUserService.StaffMemberId || (invoice.Quotation.ServiceRequest.AssignedStaffMember != null && invoice.Quotation.ServiceRequest.AssignedStaffMember.UserId == _currentUserService.UserId)))
                            || invoice.PreparedByStaffId == _currentUserService.StaffMemberId;
            if (!isAuthorized)
            {
                return Result.Failure<InvoiceDto>(new Error("Auth.Forbidden", "You are not authorized to record payments for this invoice."));
            }
        }

        if (request.Amount <= 0)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.InvalidPaymentAmount", "Payment amount must be greater than zero."));
        }

        var newAmountPaid = invoice.AmountPaid + request.Amount;
        if (newAmountPaid > invoice.GrandTotal)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.Overpayment", $"Payment amount exceeds remaining balance of AED {invoice.BalanceDue:N2}."));
        }

        var payment = new InvoicePayment
        {
            InvoiceId = invoice.Id,
            Amount = request.Amount,
            PaymentDate = request.PaymentDate ?? DateTime.UtcNow,
            PaymentMethod = request.PaymentMethod,
            PaymentReference = request.PaymentReference,
            Notes = request.Notes,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.InvoicePayments.Add(payment);

        invoice.AmountPaid = newAmountPaid;
        var newBalanceDue = invoice.GrandTotal - newAmountPaid;
        invoice.BalanceDue = Math.Max(0.00m, newBalanceDue);

        if (invoice.BalanceDue == 0.00m)
        {
            invoice.Status = InvoiceStatus.Paid;
            invoice.FinalizedAt = DateTime.UtcNow;
        }
        else
        {
            invoice.Status = InvoiceStatus.PartiallyPaid;
        }

        var auditLog = new AuditLog
        {
            EntityName = "Invoice",
            EntityId = invoice.Id,
            Action = $"Recorded payment of AED {request.Amount:N2} via {payment.PaymentMethod} for Invoice {invoice.InvoiceNumber}. New balance due: AED {newBalanceDue:N2}.",
            PerformedByUserId = _currentUserService.UserId,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        return Result.Success(MapToDto(invoice, primaryCompany));
    }

    public async Task<Result<InvoiceDto>> UpdateDetailsAsync(long id, UpdateInvoiceDetailsDto request, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
                        .ThenInclude(c => c.Company)
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Equipment)
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Equipment)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(i => i.PreparedByStaff)
            .Include(i => i.ReviewedByStaff)
            .Include(i => i.ApprovedByStaff)
            .Include(i => i.Items)
            .Include(i => i.Payments)
            .FirstOrDefaultAsync(i => i.Id == id, cancellationToken);

        if (invoice is null)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.NotFound", $"Invoice with ID {id} was not found."));
        }

        if (request.DueDate.HasValue) invoice.DueDate = request.DueDate.Value;
        if (!string.IsNullOrWhiteSpace(request.PaymentTerms)) invoice.PaymentTerms = request.PaymentTerms;
        if (request.HasBankOverride.HasValue) invoice.HasBankOverride = request.HasBankOverride.Value;
        if (request.OverrideBankName != null) invoice.OverrideBankName = request.OverrideBankName;
        if (request.OverrideBankAccountName != null) invoice.OverrideBankAccountName = request.OverrideBankAccountName;
        if (request.OverrideIban != null) invoice.OverrideIban = request.OverrideIban;
        if (request.OverrideSwiftCode != null) invoice.OverrideSwiftCode = request.OverrideSwiftCode;
        if (request.Notes != null) invoice.Notes = request.Notes;
        if (request.PreparedByStaffId.HasValue) 
        {
            invoice.PreparedByStaffId = request.PreparedByStaffId.Value;
            var prepStaff = await _dbContext.StaffMembers.AsNoTracking().FirstOrDefaultAsync(s => s.Id == request.PreparedByStaffId.Value, cancellationToken);
            if (prepStaff != null && string.IsNullOrWhiteSpace(invoice.CreatedByName))
            {
                invoice.CreatedByName = prepStaff.StaffName;
            }
        }
        if (request.ReviewedByStaffId.HasValue) invoice.ReviewedByStaffId = request.ReviewedByStaffId.Value;
        if (request.ApprovedByStaffId.HasValue) 
        {
            invoice.ApprovedByStaffId = request.ApprovedByStaffId.Value;
            var appStaff = await _dbContext.StaffMembers.AsNoTracking().FirstOrDefaultAsync(s => s.Id == request.ApprovedByStaffId.Value, cancellationToken);
            if (appStaff != null)
            {
                invoice.ApprovedByName = appStaff.StaffName;
                invoice.ApprovedAt = DateTime.UtcNow;
            }
        }

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "Invoice",
            EntityId = invoice.Id,
            Action = $"Invoice details updated for {invoice.InvoiceNumber} by Administrator (Bank Override: {invoice.HasBankOverride}).",
            PerformedByUserId = _currentUserService.UserId,
            CreatedAt = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        return Result.Success(MapToDto(invoice, primaryCompany));
    }

    private async Task<Result> ValidateItemsAsync(IReadOnlyList<InvoiceItemInputDto> items, CancellationToken cancellationToken)
    {
        if (items is null || items.Count == 0)
        {
            return Result.Failure(new Error("Invoice.EmptyItems", "Invoice must contain at least one line item."));
        }

        foreach (var item in items)
        {
            if (string.IsNullOrWhiteSpace(item.ItemDescription))
            {
                return Result.Failure(new Error("Invoice.InvalidItemDescription", "Item description is required."));
            }

            var isLabor = string.Equals(item.ItemType, "Labor", StringComparison.OrdinalIgnoreCase) ||
                          item.ChargeAmountAed.HasValue;

            if (isLabor)
            {
                var charge = item.ChargeAmountAed ?? item.UnitPrice ?? 0m;
                if (charge < 0)
                {
                    return Result.Failure(new Error("Invoice.InvalidChargeAmount", "Labor/service charge amount cannot be negative."));
                }
            }
            else
            {
                var qty = item.Quantity ?? 1;
                if (qty <= 0)
                {
                    return Result.Failure(new Error("Invoice.InvalidQuantity", "Item quantity must be greater than zero."));
                }

                var unitPrice = item.UnitPrice ?? 0m;
                if (unitPrice < 0)
                {
                    return Result.Failure(new Error("Invoice.InvalidUnitPrice", "Unit price cannot be negative."));
                }

                if (item.PartId.HasValue)
                {
                    var partExists = await _dbContext.Parts.AnyAsync(p => p.Id == item.PartId.Value, cancellationToken);
                    if (!partExists)
                    {
                        return Result.Failure(new Error("Invoice.PartNotFound", $"Referenced catalog part with ID {item.PartId.Value} does not exist."));
                    }
                }
            }
        }

        return Result.Success();
    }

    private static (decimal GrossSubtotal, List<InvoiceItem>) ProcessItems(IReadOnlyList<InvoiceItemInputDto> itemDtos)
    {
        var items = new List<InvoiceItem>();
        decimal grossSubtotal = 0m;

        foreach (var dto in itemDtos)
        {
            var isLabor = string.Equals(dto.ItemType, "Labor", StringComparison.OrdinalIgnoreCase) ||
                          dto.ChargeAmountAed.HasValue;

            if (isLabor)
            {
                var charge = dto.ChargeAmountAed ?? dto.UnitPrice ?? 0m;
                items.Add(new InvoiceItem
                {
                    ItemDescription = dto.ItemDescription.Trim(),
                    PartId = null,
                    Quantity = 1,
                    UnitPrice = charge,
                    TotalPrice = charge
                });
                grossSubtotal += charge;
            }
            else
            {
                var qty = dto.Quantity ?? 1;
                var unitPrice = dto.UnitPrice ?? 0m;
                var total = qty * unitPrice;
                items.Add(new InvoiceItem
                {
                    PartId = dto.PartId,
                    ItemDescription = dto.ItemDescription.Trim(),
                    Quantity = qty,
                    UnitPrice = unitPrice,
                    TotalPrice = total
                });
                grossSubtotal += total;
            }
        }

        return (grossSubtotal, items);
    }

    public static InvoiceDto MapToDto(Invoice invoice, Company? primaryCompany)
    {
        var sr = invoice.ServiceRequest ?? invoice.Quotation?.ServiceRequest;
        var quotation = invoice.Quotation;
        var customer = sr?.Customer ?? invoice.Customer;
        var company = customer?.Company ?? invoice.Company;

        var customerName = invoice.CustomerNameSnapshot ?? sr?.ContactPerson ?? (customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : (sr?.BusinessName ?? "Commercial Customer"));
        var companyName = invoice.CompanyNameSnapshot ?? sr?.BusinessName ?? company?.CompanyName;
        var companyId = company?.Id ?? customer?.CompanyId;

        var leadEng = invoice.TechnicianNameSnapshot ?? sr?.AssignedStaffMember?.StaffName ?? "Unassigned";

        // Bank Remittance Resolution: Check if bank details are actually configured (override vs company)
        var hasBankOverride = invoice.HasBankOverride && !string.IsNullOrWhiteSpace(invoice.OverrideIban);
        var hasCompanyBank = !string.IsNullOrWhiteSpace(primaryCompany?.Iban);
        var hasBankConfigured = hasBankOverride || hasCompanyBank;

        var bankName = hasBankOverride
            ? (invoice.OverrideBankName ?? string.Empty)
            : (hasCompanyBank ? (primaryCompany?.BankName ?? string.Empty) : string.Empty);

        var bankAccountName = hasBankOverride
            ? (invoice.OverrideBankAccountName ?? string.Empty)
            : (hasCompanyBank ? (primaryCompany?.BankAccountName ?? string.Empty) : string.Empty);

        var iban = hasBankOverride
            ? (invoice.OverrideIban ?? string.Empty)
            : (hasCompanyBank ? (primaryCompany?.Iban ?? string.Empty) : string.Empty);

        var swiftCode = hasBankOverride
            ? (invoice.OverrideSwiftCode ?? string.Empty)
            : (hasCompanyBank ? (primaryCompany?.SwiftCode ?? string.Empty) : string.Empty);

        var bankAccountNumber = hasCompanyBank ? (primaryCompany?.BankAccountNumber ?? string.Empty) : string.Empty;
        var bankBranch = hasCompanyBank ? (primaryCompany?.BankBranch ?? string.Empty) : string.Empty;
        var currency = !string.IsNullOrWhiteSpace(primaryCompany?.DefaultCurrency) ? primaryCompany.DefaultCurrency : "AED";

        var preparedName = invoice.PreparedByStaff?.StaffName ?? invoice.CreatedByName ?? "Administrator";
        var preparedRole = invoice.PreparedByStaff?.Expertise ?? (string.Equals(invoice.CreatedByName, "admin", StringComparison.OrdinalIgnoreCase) ? "Administrator" : string.Empty);
        var reviewedName = invoice.ReviewedByStaff?.StaffName ?? string.Empty;
        var reviewedRole = invoice.ReviewedByStaff?.Expertise;

        const string approvedName = "Admin";
        const string approvedRole = "";

        var itemDtos = invoice.Items?.Select(i =>
        {
            var desc = i.ItemDescription ?? string.Empty;
            var isLabor = i.PartId == null && (
                i.Quantity <= 1 && (
                    desc.Contains("Labor", StringComparison.OrdinalIgnoreCase) ||
                    desc.Contains("Service", StringComparison.OrdinalIgnoreCase) ||
                    desc.Contains("Repair", StringComparison.OrdinalIgnoreCase) ||
                    desc.Contains("Overhaul", StringComparison.OrdinalIgnoreCase) ||
                    desc.Contains("Calibration", StringComparison.OrdinalIgnoreCase) ||
                    desc.Contains("Inspection", StringComparison.OrdinalIgnoreCase) ||
                    desc.Contains("Installation", StringComparison.OrdinalIgnoreCase) ||
                    desc.Contains("Fitting", StringComparison.OrdinalIgnoreCase)
                )
            );

            if (isLabor)
            {
                return new InvoiceItemDto(
                    i.Id,
                    desc,
                    null,
                    null,
                    i.TotalPrice,
                    null,
                    "Labor",
                    i.TotalPrice
                );
            }

            return new InvoiceItemDto(
                i.Id,
                desc,
                i.Quantity,
                i.UnitPrice,
                i.TotalPrice,
                i.PartId,
                "Part",
                null
            );
        }).ToList() ?? new List<InvoiceItemDto>();

        var paymentDtos = invoice.Payments?.Select(p => new InvoicePaymentDto(
            p.Id,
            p.InvoiceId,
            p.Amount,
            p.PaymentDate,
            p.PaymentMethod,
            p.PaymentReference,
            p.Notes,
            p.CreatedAt
        )).OrderByDescending(p => p.PaymentDate).ToList() ?? new List<InvoicePaymentDto>();

        var customerEmail = customer?.Email;
        var customerTrn = customer?.Company?.TrnNumber;
        var dateOfSupply = invoice.FinalizedAt ?? sr?.DiagnosedAt ?? sr?.ClosedAt;
        var compTrn = primaryCompany?.TrnNumber ?? string.Empty;
        var tradeLic = primaryCompany?.TradeLicenseNumber ?? "CN-6650361";
        var compAddr = primaryCompany?.Address ?? "Musaffah 32, Abu Dhabi, United Arab Emirates";
        var compPhone = primaryCompany?.ContactPhone ?? "+971 55 962 0032";

        return new InvoiceDto(
            invoice.Id,
            invoice.InvoiceNumber,
            invoice.QuotationId,
            quotation?.QuotationNumber,
            invoice.ServiceRequestId ?? quotation?.ServiceRequestId,
            sr?.CustomerId ?? customer?.Id,
            customerName,
            companyId,
            companyName,
            invoice.Status,
            invoice.PaymentTerms ?? string.Empty,
            invoice.IssuedAt,
            invoice.DueDate,
            invoice.WarrantyDuration,
            !string.IsNullOrWhiteSpace(invoice.WarrantyUnit) ? invoice.WarrantyUnit : (invoice.WarrantyDuration > 0 ? "Days" : string.Empty),
            invoice.WarrantyDescription ?? string.Empty,
            invoice.ScopeSummary ?? sr?.ProblemDescription ?? "Service Invoice",
            leadEng,
            invoice.PreparedByStaffId,
            preparedName,
            preparedRole ?? string.Empty,
            invoice.ReviewedByStaffId,
            reviewedName,
            reviewedRole ?? string.Empty,
            invoice.ApprovedByStaffId,
            invoice.ApprovedByName ?? approvedName,
            approvedRole ?? string.Empty,
            invoice.HasBankOverride,
            bankName,
            bankAccountName,
            iban,
            swiftCode,
            invoice.Notes,
            invoice.Subtotal,
            invoice.GrandTotal,
            invoice.AmountPaid,
            invoice.BalanceDue > 0 ? invoice.BalanceDue : (invoice.AmountPaid == 0 ? invoice.GrandTotal : 0.00m),
            itemDtos,
            invoice.CreatedAt,
            paymentDtos,
            invoice.InvoiceType,
            invoice.DiscountAmount,
            invoice.TaxableSubtotal,
            invoice.IsVatApplied,
            invoice.VatRate,
            invoice.VatAmount,
            invoice.FinalizedAt,
            dateOfSupply,
            sr?.ReferenceCode,
            leadEng,
            invoice.PhoneSnapshot ?? sr?.CustomerPhone ?? customer?.Phone,
            customerEmail,
            customerTrn,
            invoice.ServiceAddressSnapshot ?? sr?.ServiceAddress ?? company?.Address,
            invoice.EquipmentSummarySnapshot ?? (sr?.Equipment != null ? $"{sr.Equipment.Brand} {sr.Equipment.Model} ({sr.Equipment.SerialNumber})" : (!string.IsNullOrWhiteSpace(sr?.EquipmentType) ? $"{sr.EquipmentType} {sr.EquipmentModel}".Trim() : null)),
            invoice.CreatedByUserId,
            invoice.CreatedByName ?? preparedName,
            invoice.IssuedByUserId,
            invoice.IssuedByName,
            invoice.ApprovedByUserId,
            invoice.ApprovedByName ?? "Admin",
            invoice.ApprovedAt,
            "Admin",
            "",
            compTrn,
            tradeLic,
            compAddr,
            compPhone,
            hasBankConfigured,
            bankAccountNumber,
            bankBranch,
            currency
        );
    }

    private async Task<Company?> GetPrimaryCompanyAsync(CancellationToken cancellationToken)
    {
        return await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken)
            ?? await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
    }
}
