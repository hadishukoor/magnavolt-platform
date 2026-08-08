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

    public PdfService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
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
            .Include(i => i.PreparedByStaff)
            .Include(i => i.ReviewedByStaff)
            .Include(i => i.ApprovedByStaff)
            .FirstOrDefaultAsync(i => i.Id == invoiceId, cancellationToken);

        if (invoice == null)
        {
            return Result.Failure<byte[]>(new Error("Invoice.NotFound", $"Invoice with ID {invoiceId} was not found."));
        }

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        var viewModel = MapToInvoiceViewModel(invoice, primaryCompany);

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
            Address = "P.O. Box 94821, Dubai & Abu Dhabi",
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

        var items = q.Items?.Select((item, idx) => new QuotationPdfItemViewModel(
            idx + 1,
            item.ItemDescription,
            item.Quantity,
            item.UnitPrice,
            item.TotalPrice
        )).ToList() ?? new List<QuotationPdfItemViewModel>();

        var itemsSum = q.Items?.Sum(i => i.TotalPrice) ?? 0m;
        var discount = itemsSum - q.GrandTotal;
        if (discount < 0) discount = 0m;

        var revNum = 0;
        if (q.QuotationNumber.Contains("-R"))
        {
            var parts = q.QuotationNumber.Split("-R");
            if (parts.Length > 1 && int.TryParse(parts[1], out var r)) revNum = r;
        }

        var leadEng = q.ServiceRequest?.AssignedStaffMember?.StaffName ?? "Senior Engineering Specialist";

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
            RevisionText = revNum > 0 ? $"v{revNum} (R{revNum} Revised)" : "v0 (R0 Initial Issue)",
            IssueDate = q.CreatedAt,
            ValidUntil = q.ValidUntil,

            CustomerName = customer != null ? $"{customer.FirstName} {customer.LastName}" : string.Empty,
            ClientCompanyName = clientComp?.CompanyName ?? string.Empty,
            CustomerPhone = customer?.Phone ?? string.Empty,
            CustomerEmail = customer?.Email ?? string.Empty,
            ClientTrn = clientComp?.TrnNumber ?? string.Empty,

            ServiceTicketRef = q.ServiceRequest?.ReferenceCode ?? string.Empty,
            LinkedQuotationRef = q.QuotationNumber,
            PaymentTerms = !string.IsNullOrWhiteSpace(q.PaymentTerms) ? q.PaymentTerms : "Net 30 Days",
            CurrencyCode = q.CurrencyCode ?? "AED",

            LeadEngineerName = leadEng,
            EstimatedDuration = "1 - 2 Days On-Site",
            ScopeSummary = !string.IsNullOrWhiteSpace(q.ScopeSummary) ? q.ScopeSummary : (q.ServiceRequest?.ProblemDescription ?? string.Empty),
            WarrantyFormatted = $"{q.WarrantyDuration} {q.WarrantyUnit} — {q.WarrantyDescription}",

            SubtotalAed = q.Subtotal,
            DiscountAmountAed = discount,
            GrandTotalAed = q.GrandTotal,

            PreparedByName = q.PreparedByStaff?.StaffName ?? "Service Administration",
            PreparedByRole = q.PreparedByStaff?.Expertise ?? "Service Administrator",
            ReviewedByName = q.ReviewedByStaff?.StaffName ?? "Lead Operations Engineer",
            ReviewedByRole = q.ReviewedByStaff?.Expertise ?? "Operations Engineer",
            ApprovedByName = q.ApprovedByStaff?.StaffName ?? "General Management",
            ApprovedByRole = q.ApprovedByStaff?.Expertise ?? "General Manager",

            Items = items
        };
    }

    private static InvoicePdfViewModel MapToInvoiceViewModel(Invoice inv, Company company)
    {
        var quotation = inv.Quotation;
        var customer = quotation?.ServiceRequest?.Customer;
        var clientComp = customer?.Company;

        var items = inv.Items?.Select((item, idx) => new InvoicePdfItemViewModel(
            idx + 1,
            item.ItemDescription,
            item.Quantity,
            item.UnitPrice,
            item.TotalPrice
        )).ToList() ?? new List<InvoicePdfItemViewModel>();

        var leadEng = quotation?.ServiceRequest?.AssignedStaffMember?.StaffName ?? "Senior Engineering Specialist";

        // Bank Remittance Resolution: Invoice override vs Primary Company Settings
        var bankName = inv.HasBankOverride && !string.IsNullOrWhiteSpace(inv.OverrideBankName)
            ? inv.OverrideBankName
            : (!string.IsNullOrWhiteSpace(company.BankName) ? company.BankName : "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)");

        var bankAccountName = inv.HasBankOverride && !string.IsNullOrWhiteSpace(inv.OverrideBankAccountName)
            ? inv.OverrideBankAccountName
            : (!string.IsNullOrWhiteSpace(company.BankAccountName) ? company.BankAccountName : "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C");

        var iban = inv.HasBankOverride && !string.IsNullOrWhiteSpace(inv.OverrideIban)
            ? inv.OverrideIban
            : (!string.IsNullOrWhiteSpace(company.Iban) ? company.Iban : "AE48 0260 0000 1234 5678 901");

        var swiftCode = inv.HasBankOverride && !string.IsNullOrWhiteSpace(inv.OverrideSwiftCode)
            ? inv.OverrideSwiftCode
            : (!string.IsNullOrWhiteSpace(company.SwiftCode) ? company.SwiftCode : "CBDUAE2X");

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
            InvoiceStatusText = inv.Status.ToString(),
            IsPaid = inv.Status == Core.Enums.InvoiceStatus.Paid,
            IssuedAt = inv.IssuedAt,
            DueDate = inv.DueDate,

            CustomerName = customer != null ? $"{customer.FirstName} {customer.LastName}" : string.Empty,
            ClientCompanyName = clientComp?.CompanyName ?? string.Empty,
            CustomerPhone = customer?.Phone ?? string.Empty,
            CustomerEmail = customer?.Email ?? string.Empty,
            ClientTrn = clientComp?.TrnNumber ?? string.Empty,

            ServiceTicketRef = quotation?.ServiceRequest?.ReferenceCode ?? string.Empty,
            LinkedQuotationRef = quotation?.QuotationNumber ?? string.Empty,
            PaymentTerms = !string.IsNullOrWhiteSpace(inv.PaymentTerms) ? inv.PaymentTerms : "Net 30 Days",
            CurrencyCode = inv.CurrencyCode ?? "AED",

            LeadEngineerName = leadEng,
            EstimatedDuration = "Completed Execution",
            ScopeSummary = !string.IsNullOrWhiteSpace(inv.ScopeSummary) ? inv.ScopeSummary : (quotation?.ServiceRequest?.ProblemDescription ?? string.Empty),
            WarrantyFormatted = $"{inv.WarrantyDuration} {inv.WarrantyUnit} — {inv.WarrantyDescription}",

            BankName = bankName,
            BankAccountName = bankAccountName,
            Iban = iban,
            SwiftCode = swiftCode,

            SubtotalAed = inv.Subtotal,
            DiscountAmountAed = 0m,
            GrandTotalAed = inv.GrandTotal,
            PaidAmountAed = inv.Status == Core.Enums.InvoiceStatus.Paid ? inv.GrandTotal : 0m,
            BalanceDueAed = inv.Status == Core.Enums.InvoiceStatus.Paid ? 0m : inv.GrandTotal,

            PreparedByName = inv.PreparedByStaff?.StaffName ?? "Accounts & Billing",
            PreparedByRole = inv.PreparedByStaff?.Expertise ?? "Billing Specialist",
            ReviewedByName = inv.ReviewedByStaff?.StaffName ?? "Finance Controller",
            ReviewedByRole = inv.ReviewedByStaff?.Expertise ?? "Finance Controller",
            ApprovedByName = inv.ApprovedByStaff?.StaffName ?? "General Management",
            ApprovedByRole = inv.ApprovedByStaff?.Expertise ?? "General Manager",

            Items = items
        };
    }
}
