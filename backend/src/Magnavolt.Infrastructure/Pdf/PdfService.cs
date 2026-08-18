using Microsoft.EntityFrameworkCore;
using QuestPDF.Fluent;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Pdf;
using Magnavolt.Core.Entities;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Pdf;

public class PdfService : IPdfService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;

    public PdfService(MagnavoltDbContext dbContext, ICurrentUserService currentUserService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
    }

    public async Task<Result<byte[]>> GenerateQuotationPdfAsync(long quotationId, CancellationToken cancellationToken = default)
    {
        var quotation = await _dbContext.Quotations
            .AsNoTracking()
            .Include(q => q.Items)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(q => q.PreparedByStaff)
            .Include(q => q.ReviewedByStaff)
            .Include(q => q.ApprovedByStaff)
            .FirstOrDefaultAsync(q => q.Id == quotationId, cancellationToken);

        if (quotation == null)
        {
            return Result.Failure<byte[]>(new Error("Quotation.NotFound", $"Quotation with ID {quotationId} was not found."));
        }

        // Server-Side Tenancy & RBAC Enforcement (IDOR Protection)
        if (_currentUserService.IsTechnician && _currentUserService.StaffMemberId.HasValue)
        {
            var assignedStaffId = quotation.ServiceRequest?.AssignedStaffMemberId;
            if (assignedStaffId != _currentUserService.StaffMemberId.Value)
            {
                return Result.Failure<byte[]>(new Error("Access.Forbidden", "You are not authorized to download PDF for this quotation."));
            }
        }

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        var viewModel = MapToQuotationViewModel(quotation, primaryCompany);

        var document = new QuotationPdfDocument(viewModel);
        var pdfBytes = document.GeneratePdf();

        return Result.Success(pdfBytes);
    }

    public async Task<Result<byte[]>> GenerateInvoicePdfAsync(long invoiceId, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
            .AsNoTracking()
            .Include(i => i.Items)
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
                        .ThenInclude(c => c.Company)
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(i => i.PreparedByStaff)
            .Include(i => i.ReviewedByStaff)
            .Include(i => i.ApprovedByStaff)
            .FirstOrDefaultAsync(i => i.Id == invoiceId, cancellationToken);

        if (invoice == null)
        {
            return Result.Failure<byte[]>(new Error("Invoice.NotFound", $"Invoice with ID {invoiceId} was not found."));
        }

        // Resolve Service Request & Customer (supports Quotation-linked or Direct/QuickFix Invoices)
        var serviceRequest = invoice.Quotation?.ServiceRequest ?? invoice.ServiceRequest;

        // Server-Side Tenancy & RBAC Enforcement (IDOR Protection)
        if (_currentUserService.IsTechnician && _currentUserService.StaffMemberId.HasValue)
        {
            var assignedStaffId = serviceRequest?.AssignedStaffMemberId;
            if (assignedStaffId != _currentUserService.StaffMemberId.Value)
            {
                return Result.Failure<byte[]>(new Error("Access.Forbidden", "You are not authorized to download PDF for this invoice."));
            }
        }

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        var viewModel = MapToInvoiceViewModel(invoice, serviceRequest, primaryCompany);

        var document = new InvoicePdfDocument(viewModel);
        var pdfBytes = document.GeneratePdf();

        return Result.Success(pdfBytes);
    }

    private async Task<Company> GetPrimaryCompanyAsync(CancellationToken cancellationToken)
    {
        var company = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken)
            ?? await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(cancellationToken);

        if (company != null)
        {
            return company;
        }

        return new Company
        {
            Id = 1,
            CompanyName = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            Address = "P.O. Box 94821, Dubai & Abu Dhabi, United Arab Emirates",
            City = "Dubai",
            TrnNumber = "100492817200003",
            TradeLicenseNumber = "CN-1092834",
            ContactPhone = "+971 4 888 9900",
            ContactEmail = "info@magnavolt.ae",
            Website = "www.magnavolt.ae",
            BankName = "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)",
            BankAccountName = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            Iban = "AE48 0260 0000 1234 5678 901",
            SwiftCode = "CBDUAE2X"
        };
    }

    private static QuotationPdfViewModel MapToQuotationViewModel(Quotation q, Company company)
    {
        var customer = q.ServiceRequest?.Customer;
        var clientComp = customer?.Company;

        var items = q.Items?.Select((item, idx) =>
        {
            var isLabor = item.PartId == null && (
                item.ItemDescription.Contains("Labor", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Service", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Repair", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Overhaul", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Diagnostic", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Calibration", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Inspection", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Replacement &", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Installation", StringComparison.OrdinalIgnoreCase)
            );

            return new QuotationPdfItemViewModel(
                idx + 1,
                item.ItemDescription,
                isLabor ? null : item.Quantity,
                isLabor ? null : item.UnitPrice,
                item.TotalPrice,
                isLabor
            );
        }).ToList() ?? new List<QuotationPdfItemViewModel>();

        var sparePartsSubtotal = items.Where(i => !i.IsLabor).Sum(i => i.TotalPriceAed);
        var laborSubtotal = items.Where(i => i.IsLabor).Sum(i => i.TotalPriceAed);

        var revNum = 0;
        if (q.QuotationNumber.Contains("-R"))
        {
            var parts = q.QuotationNumber.Split("-R");
            if (parts.Length > 1 && int.TryParse(parts[1], out var r)) revNum = r;
        }

        var leadEng = q.TechnicianNameSnapshot ?? q.ServiceRequest?.AssignedStaffMember?.StaffName ?? string.Empty;

        var compSignatory = company.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(company.ManagerName) ? company.ManagerName : company.OwnerName)
            : (!string.IsNullOrWhiteSpace(company.OwnerName) ? company.OwnerName : company.ManagerName);

        var compSignatoryRole = company.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(company.ManagerDesignation) ? company.ManagerDesignation : "General Manager")
            : (!string.IsNullOrWhiteSpace(company.OwnerDesignation) ? company.OwnerDesignation : "Managing Director");

        var compReviewer = company.DocumentSignatory == "Manager"
            ? company.OwnerName
            : company.ManagerName;

        var preparedName = q.PreparedByStaff?.StaffName ?? q.CreatedByName ?? (q.ServiceRequest?.AssignedStaffMember?.StaffName ?? string.Empty);
        var preparedRole = q.PreparedByStaff?.Expertise ?? "Field Specialist";
        var reviewedName = q.ReviewedByStaff?.StaffName ?? (compReviewer != null ? $"{compReviewer} (Reviewer)" : string.Empty);
        var reviewedRole = q.ReviewedByStaff?.Expertise ?? "Operations Engineer";
        var approvedName = q.ApprovedByName ?? q.ApprovedByStaff?.StaffName ?? (!string.IsNullOrWhiteSpace(q.SignatoryName) ? q.SignatoryName : (!string.IsNullOrWhiteSpace(compSignatory) ? compSignatory : string.Empty));
        var approvedRole = q.ApprovedByStaff?.Expertise ?? (!string.IsNullOrWhiteSpace(q.SignatoryDesignation) ? q.SignatoryDesignation : (!string.IsNullOrWhiteSpace(compSignatoryRole) ? compSignatoryRole : "Director of Technical Operations"));

        return new QuotationPdfViewModel
        {
            CompanyName = !string.IsNullOrWhiteSpace(company.CompanyName) ? company.CompanyName : "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            CompanyAddress = !string.IsNullOrWhiteSpace(company.Address) ? company.Address : "P.O. Box 94821, Dubai & Abu Dhabi, United Arab Emirates",
            CompanyCity = !string.IsNullOrWhiteSpace(company.City) ? company.City : "Dubai",
            CompanyPhone = !string.IsNullOrWhiteSpace(company.ContactPhone) ? company.ContactPhone : "+971 4 888 9900",
            CompanyEmail = !string.IsNullOrWhiteSpace(company.ContactEmail) ? company.ContactEmail : "info@magnavolt.ae",
            CompanyWebsite = !string.IsNullOrWhiteSpace(company.Website) ? company.Website : "www.magnavolt.ae",
            TradeLicenseNumber = !string.IsNullOrWhiteSpace(company.TradeLicenseNumber) ? company.TradeLicenseNumber : "CN-1092834",
            CompanyTrn = !string.IsNullOrWhiteSpace(company.TrnNumber) ? company.TrnNumber : "100492817200003",

            QuotationNumber = q.QuotationNumber,
            RevisionText = revNum > 0 ? $"Revision: {revNum}" : "Version: 1",
            StatusText = q.Status.ToString(),
            IssueDate = q.CreatedAt,
            ValidUntil = q.ValidUntil,

            CustomerName = q.CustomerNameSnapshot ?? (customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : (q.ServiceRequest?.ContactPerson ?? string.Empty)),
            ClientCompanyName = q.CompanyNameSnapshot ?? clientComp?.CompanyName ?? (q.ServiceRequest?.BusinessName ?? string.Empty),
            CustomerPhone = q.PhoneSnapshot ?? customer?.Phone ?? (q.ServiceRequest?.CustomerPhone ?? string.Empty),
            CustomerEmail = customer?.Email ?? string.Empty,
            ClientTrn = clientComp?.TrnNumber ?? string.Empty,
            ServiceAddress = q.ServiceAddressSnapshot ?? q.ServiceRequest?.ServiceAddress ?? (clientComp?.Address ?? string.Empty),

            ServiceTicketRef = q.ServiceRequest?.ReferenceCode ?? string.Empty,
            LinkedQuotationRef = q.QuotationNumber,
            PaymentTerms = !string.IsNullOrWhiteSpace(q.PaymentTerms) ? q.PaymentTerms : "Net 30 Days",
            CurrencyCode = q.CurrencyCode ?? "AED",

            LeadEngineerName = leadEng,
            EstimatedDuration = "1 - 2 Days On-Site",
            ScopeSummary = !string.IsNullOrWhiteSpace(q.ScopeSummary) ? q.ScopeSummary : (q.ServiceRequest?.ProblemDescription ?? string.Empty),
            DiagnosticFindings = q.DiagnosticFindingsSnapshot ?? q.ServiceRequest?.DiagnosticFindings ?? string.Empty,
            RecommendedScope = q.RecommendedScopeSnapshot ?? q.ServiceRequest?.RecommendedScope ?? string.Empty,
            WarrantyFormatted = $"{q.WarrantyDuration} {q.WarrantyUnit} — {q.WarrantyDescription}",

            // Server-Authoritative Commercial Breakdown
            SparePartsSubtotalAed = sparePartsSubtotal,
            LaborSubtotalAed = laborSubtotal,
            SubtotalAed = q.Subtotal,
            DiscountAmountAed = q.DiscountAmount,
            TaxableSubtotalAed = q.TaxableSubtotal,
            IsVatApplied = q.IsVatApplied,
            VatRate = q.VatRate,
            VatAmountAed = q.VatAmount,
            GrandTotalAed = q.GrandTotal,

            PreparedByName = preparedName,
            PreparedByRole = preparedRole,
            ReviewedByName = reviewedName,
            ReviewedByRole = reviewedRole,
            ApprovedByName = approvedName,
            ApprovedByRole = approvedRole,

            Items = items
        };
    }

    private static InvoicePdfViewModel MapToInvoiceViewModel(Invoice inv, ServiceRequest? serviceRequest, Company company)
    {
        var customer = serviceRequest?.Customer;
        var clientComp = customer?.Company;

        var items = inv.Items?.Select((item, idx) =>
        {
            var isLabor = item.PartId == null && (
                item.ItemDescription.Contains("Labor", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Service", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Repair", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Overhaul", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Diagnostic", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Calibration", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Inspection", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Replacement &", StringComparison.OrdinalIgnoreCase) ||
                item.ItemDescription.Contains("Installation", StringComparison.OrdinalIgnoreCase)
            );

            return new InvoicePdfItemViewModel(
                idx + 1,
                item.ItemDescription,
                isLabor ? null : item.Quantity,
                isLabor ? null : item.UnitPrice,
                item.TotalPrice,
                isLabor
            );
        }).ToList() ?? new List<InvoicePdfItemViewModel>();

        var sparePartsSubtotal = items.Where(i => !i.IsLabor).Sum(i => i.TotalPriceAed);
        var laborSubtotal = items.Where(i => i.IsLabor).Sum(i => i.TotalPriceAed);

        var leadEng = inv.TechnicianNameSnapshot ?? serviceRequest?.AssignedStaffMember?.StaffName ?? string.Empty;

        // Bank Remittance Resolution: Conditional based on actual configuration
        var hasBankOverride = inv.HasBankOverride && !string.IsNullOrWhiteSpace(inv.OverrideIban);
        var hasCompanyBank = !string.IsNullOrWhiteSpace(company.Iban);
        var hasBankConfigured = hasBankOverride || hasCompanyBank;

        var bankName = hasBankOverride ? (inv.OverrideBankName ?? string.Empty) : (hasCompanyBank ? (company.BankName ?? string.Empty) : string.Empty);
        var bankAccountName = hasBankOverride ? (inv.OverrideBankAccountName ?? string.Empty) : (hasCompanyBank ? (company.BankAccountName ?? string.Empty) : string.Empty);
        var iban = hasBankOverride ? (inv.OverrideIban ?? string.Empty) : (hasCompanyBank ? (company.Iban ?? string.Empty) : string.Empty);
        var swiftCode = hasBankOverride ? (inv.OverrideSwiftCode ?? string.Empty) : (hasCompanyBank ? (company.SwiftCode ?? string.Empty) : string.Empty);

        var latestPayment = inv.Payments?.OrderByDescending(p => p.PaymentDate).FirstOrDefault();

        var compSignatory = company.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(company.ManagerName) ? company.ManagerName : company.OwnerName)
            : (!string.IsNullOrWhiteSpace(company.OwnerName) ? company.OwnerName : company.ManagerName);

        var compSignatoryRole = company.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(company.ManagerDesignation) ? company.ManagerDesignation : "General Manager")
            : (!string.IsNullOrWhiteSpace(company.OwnerDesignation) ? company.OwnerDesignation : "Managing Director");

        var compReviewer = company.DocumentSignatory == "Manager"
            ? company.OwnerName
            : company.ManagerName;

        var preparedName = inv.PreparedByStaff?.StaffName ?? inv.CreatedByName ?? (serviceRequest?.AssignedStaffMember?.StaffName ?? string.Empty);
        var preparedRole = inv.PreparedByStaff?.Expertise ?? "Billing Specialist";
        var reviewedName = inv.ReviewedByStaff?.StaffName ?? (compReviewer != null ? $"{compReviewer} (Reviewer)" : string.Empty);
        var reviewedRole = inv.ReviewedByStaff?.Expertise ?? "Finance Controller";
        var approvedName = inv.ApprovedByName ?? inv.ApprovedByStaff?.StaffName ?? (!string.IsNullOrWhiteSpace(inv.SignatoryName) ? inv.SignatoryName : (!string.IsNullOrWhiteSpace(compSignatory) ? compSignatory : string.Empty));
        var approvedRole = inv.ApprovedByStaff?.Expertise ?? (!string.IsNullOrWhiteSpace(inv.SignatoryDesignation) ? inv.SignatoryDesignation : (!string.IsNullOrWhiteSpace(compSignatoryRole) ? compSignatoryRole : "Director of Technical Operations"));

        return new InvoicePdfViewModel
        {
            CompanyName = !string.IsNullOrWhiteSpace(company.CompanyName) ? company.CompanyName : "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            CompanyAddress = !string.IsNullOrWhiteSpace(company.Address) ? company.Address : "P.O. Box 94821, Dubai & Abu Dhabi, United Arab Emirates",
            CompanyCity = !string.IsNullOrWhiteSpace(company.City) ? company.City : "Dubai",
            CompanyPhone = !string.IsNullOrWhiteSpace(company.ContactPhone) ? company.ContactPhone : "+971 4 888 9900",
            CompanyEmail = !string.IsNullOrWhiteSpace(company.ContactEmail) ? company.ContactEmail : "info@magnavolt.ae",
            CompanyWebsite = !string.IsNullOrWhiteSpace(company.Website) ? company.Website : "www.magnavolt.ae",
            TradeLicenseNumber = !string.IsNullOrWhiteSpace(company.TradeLicenseNumber) ? company.TradeLicenseNumber : "CN-1092834",
            CompanyTrn = !string.IsNullOrWhiteSpace(company.TrnNumber) ? company.TrnNumber : "100492817200003",

            InvoiceNumber = inv.InvoiceNumber,
            InvoiceType = inv.InvoiceType.ToString(),
            InvoiceStatusText = inv.Status switch
            {
                Core.Enums.InvoiceStatus.Draft => "Draft",
                Core.Enums.InvoiceStatus.Issued => "Issued",
                Core.Enums.InvoiceStatus.PartiallyPaid => "Partially Paid",
                Core.Enums.InvoiceStatus.Paid => "Paid",
                Core.Enums.InvoiceStatus.Overdue => "Overdue",
                Core.Enums.InvoiceStatus.Cancelled => "Cancelled",
                _ => inv.Status.ToString()
            },
            IsPaid = inv.Status == Core.Enums.InvoiceStatus.Paid,
            IssuedAt = inv.IssuedAt,
            DueDate = inv.DueDate,
            DateOfSupply = inv.FinalizedAt ?? serviceRequest?.DiagnosedAt ?? serviceRequest?.ClosedAt,
            FinalizedAt = inv.FinalizedAt,

            CustomerName = inv.CustomerNameSnapshot ?? (customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : (serviceRequest?.ContactPerson ?? string.Empty)),
            ClientCompanyName = inv.CompanyNameSnapshot ?? clientComp?.CompanyName ?? (serviceRequest?.BusinessName ?? string.Empty),
            CustomerPhone = inv.PhoneSnapshot ?? customer?.Phone ?? (serviceRequest?.CustomerPhone ?? string.Empty),
            CustomerEmail = customer?.Email ?? string.Empty,
            ClientTrn = clientComp?.TrnNumber ?? string.Empty,
            ServiceAddress = inv.ServiceAddressSnapshot ?? serviceRequest?.ServiceAddress ?? (clientComp?.Address ?? string.Empty),

            ServiceTicketRef = serviceRequest?.ReferenceCode ?? string.Empty,
            LinkedQuotationRef = inv.Quotation?.QuotationNumber,
            PaymentTerms = !string.IsNullOrWhiteSpace(inv.PaymentTerms) ? inv.PaymentTerms : "Net 30 Days",
            CurrencyCode = inv.CurrencyCode ?? "AED",

            LeadEngineerName = leadEng,
            EstimatedDuration = "Completed Execution",
            ScopeSummary = !string.IsNullOrWhiteSpace(inv.ScopeSummary) ? inv.ScopeSummary : (inv.Quotation?.ScopeSummary ?? serviceRequest?.ProblemDescription ?? string.Empty),
            WarrantyFormatted = $"{inv.WarrantyDuration} {inv.WarrantyUnit} — {inv.WarrantyDescription}",

            // Bank Remittance
            HasBankConfigured = hasBankConfigured,
            BankName = bankName,
            BankAccountName = bankAccountName,
            Iban = iban,
            SwiftCode = swiftCode,

            // Commercial Totals
            SparePartsSubtotalAed = sparePartsSubtotal,
            LaborSubtotalAed = laborSubtotal,
            SubtotalAed = inv.Subtotal,
            DiscountAmountAed = inv.DiscountAmount,
            TaxableSubtotalAed = inv.TaxableSubtotal,
            IsVatApplied = inv.IsVatApplied,
            VatRate = inv.VatRate,
            VatAmountAed = inv.VatAmount,
            GrandTotalAed = inv.GrandTotal,
            PaidAmountAed = inv.AmountPaid,
            BalanceDueAed = inv.BalanceDue,

            PaymentMethod = latestPayment?.PaymentMethod,
            PaymentDate = latestPayment?.PaymentDate,
            PaymentReference = latestPayment?.PaymentReference,

            PreparedByName = preparedName,
            PreparedByRole = preparedRole,
            ReviewedByName = reviewedName,
            ReviewedByRole = reviewedRole,
            ApprovedByName = approvedName,
            ApprovedByRole = approvedRole,

            Items = items
        };
    }
}
