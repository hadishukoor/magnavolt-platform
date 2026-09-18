using Microsoft.EntityFrameworkCore;
using QuestPDF.Fluent;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Pdf;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

using Microsoft.Extensions.DependencyInjection;

namespace Magnavolt.Infrastructure.Pdf;

public class PdfService : IPdfService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;
    private readonly IServiceProvider _serviceProvider;

    public PdfService(MagnavoltDbContext dbContext, ICurrentUserService currentUserService, IServiceProvider serviceProvider)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
        _serviceProvider = serviceProvider;
    }

    public async Task<Result<byte[]>> GenerateQuotationPdfAsync(long quotationId, CancellationToken cancellationToken = default)
    {
        var quotation = await _dbContext.Quotations
            .AsNoTracking()
            .Include(q => q.Items)
            .Include(q => q.Customer)
                .ThenInclude(c => c.Company)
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
        if (_currentUserService.IsTechnician)
        {
            if (quotation.QuotationType == QuotationType.Commercial)
            {
                return Result.Failure<byte[]>(new Error("Access.Forbidden", "Technicians are not authorized to download PDF for commercial quotations."));
            }

            var effectiveStaffId = await GetEffectiveTechnicianStaffIdAsync(cancellationToken);
            if (!effectiveStaffId.HasValue)
            {
                return Result.Failure<byte[]>(new Error("Access.Forbidden", "Technician profile is not linked to an active staff record."));
            }

            var assignedStaffId = quotation.ServiceRequest?.AssignedStaffMemberId;
            var assignedUserId = quotation.ServiceRequest?.AssignedStaffMember?.UserId;
            var isAssignedToThisTech = (assignedStaffId.HasValue && assignedStaffId.Value == effectiveStaffId.Value)
                                    || (_currentUserService.UserId.HasValue && assignedUserId.HasValue && assignedUserId.Value == _currentUserService.UserId.Value);

            if (!isAssignedToThisTech)
            {
                return Result.Failure<byte[]>(new Error("Access.Forbidden", "You are not authorized to download PDF for this quotation."));
            }
        }

        User? creatorUser = null;
        if (quotation.CreatedByUserId.HasValue)
        {
            creatorUser = await _dbContext.Users
                .AsNoTracking()
                .Include(u => u.StaffMember)
                .FirstOrDefaultAsync(u => u.Id == quotation.CreatedByUserId.Value, cancellationToken);
        }

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        var viewModel = MapToQuotationViewModel(quotation, primaryCompany, creatorUser);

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
            .Include(i => i.Customer)
                .ThenInclude(c => c.Company)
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
        if (_currentUserService.IsTechnician)
        {
            var effectiveStaffId = await GetEffectiveTechnicianStaffIdAsync(cancellationToken);
            if (!effectiveStaffId.HasValue)
            {
                return Result.Failure<byte[]>(new Error("Access.Forbidden", "Technician profile is not linked to an active staff record."));
            }

            var assignedStaffId = serviceRequest?.AssignedStaffMemberId;
            var assignedUserId = serviceRequest?.AssignedStaffMember?.UserId;
            var isAssignedToThisTech = (assignedStaffId.HasValue && assignedStaffId.Value == effectiveStaffId.Value)
                                    || (_currentUserService.UserId.HasValue && assignedUserId.HasValue && assignedUserId.Value == _currentUserService.UserId.Value);

            if (!isAssignedToThisTech)
            {
                return Result.Failure<byte[]>(new Error("Access.Forbidden", "You are not authorized to download PDF for this invoice."));
            }
        }

        User? creatorUser = null;
        if (invoice.CreatedByUserId.HasValue)
        {
            creatorUser = await _dbContext.Users
                .AsNoTracking()
                .Include(u => u.StaffMember)
                .FirstOrDefaultAsync(u => u.Id == invoice.CreatedByUserId.Value, cancellationToken);
        }

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        var viewModel = MapToInvoiceViewModel(invoice, serviceRequest, primaryCompany, creatorUser);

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
            Address = "Musaffah 32, Abu Dhabi, United Arab Emirates",
            City = "Abu Dhabi",
            TrnNumber = "",
            TradeLicenseNumber = "CN-6650361",
            ContactPhone = "+971 55 962 0032",
            ContactEmail = "admin@magnavoltuae.com",
            Website = "magnavoltuae.com",
            BankName = "RAK Bank",
            BankAccountName = "Magnavolt Technical Services LLC - S.P.C",
            BankAccountNumber = "0393735724001",
            Iban = "AE100400000039375724001",
            BankBranch = "Mussaffah, Abu Dhabi",
            DefaultCurrency = "AED",
            SwiftCode = string.Empty
        };
    }

    private static QuotationPdfViewModel MapToQuotationViewModel(Quotation q, Company company, User? creatorUser)
    {
        var customer = q.Customer ?? q.ServiceRequest?.Customer;
        var clientComp = customer?.Company;
        var isCommercial = q.QuotationType == QuotationType.Commercial;

        var items = q.Items?.OrderBy(i => i.SortOrder).Select((item, idx) =>
        {
            var isLabor = item.PartId == null && !isCommercial;

            var description = isLabor
                ? (!string.IsNullOrWhiteSpace(item.ItemDescription) ? item.ItemDescription : (item.ItemName ?? "Labor / Service Charge"))
                : (!string.IsNullOrWhiteSpace(item.ItemName) && !string.IsNullOrWhiteSpace(item.ItemDescription) && !item.ItemDescription.StartsWith(item.ItemName, StringComparison.OrdinalIgnoreCase)
                    ? $"{item.ItemName}: {item.ItemDescription}"
                    : (!string.IsNullOrWhiteSpace(item.ItemDescription) ? item.ItemDescription : (item.ItemName ?? "Item")));

            return new QuotationPdfItemViewModel(
                idx + 1,
                description,
                isLabor ? null : item.Quantity,
                isLabor ? null : item.UnitPrice,
                item.TotalPrice,
                isLabor,
                item.ItemName,
                item.Brand,
                item.Model,
                !string.IsNullOrWhiteSpace(item.Unit) ? item.Unit : "PCS",
                item.DiscountAmount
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

        // Assigned Specialist on Ticket
        string assignedSpecialist;
        if (isCommercial)
        {
            assignedSpecialist = string.Empty;
        }
        else
        {
            var techOnTicket = q.TechnicianNameSnapshot ?? q.ServiceRequest?.AssignedStaffMember?.StaffName;
            assignedSpecialist = !string.IsNullOrWhiteSpace(techOnTicket) ? techOnTicket : "Unassigned";
        }

        var compSignatory = company.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(company.ManagerName) ? company.ManagerName : company.OwnerName)
            : (!string.IsNullOrWhiteSpace(company.OwnerName) ? company.OwnerName : company.ManagerName);

        var compSignatoryRole = company.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(company.ManagerDesignation) ? company.ManagerDesignation : "General Manager")
            : (!string.IsNullOrWhiteSpace(company.OwnerDesignation) ? company.OwnerDesignation : "Managing Director");

        // 1. Resolve Creator Name & Legitimate Role (No Fabricated Roles!)
        string preparedName;
        string? preparedRole = null;

        if (q.PreparedByStaff != null)
        {
            preparedName = q.PreparedByStaff.StaffName;
            preparedRole = !string.IsNullOrWhiteSpace(q.PreparedByStaff.Expertise) ? q.PreparedByStaff.Expertise : "Technician";
        }
        else if (creatorUser?.StaffMember != null)
        {
            preparedName = creatorUser.StaffMember.StaffName;
            preparedRole = !string.IsNullOrWhiteSpace(creatorUser.StaffMember.Expertise) ? creatorUser.StaffMember.Expertise : "Technician";
        }
        else if (creatorUser != null && (creatorUser.Role == "Admin" || creatorUser.Username.Equals("admin", StringComparison.OrdinalIgnoreCase)))
        {
            preparedName = !string.IsNullOrWhiteSpace(q.CreatedByName) ? q.CreatedByName : creatorUser.Username;
            preparedRole = "Administrator";
        }
        else if (!string.IsNullOrWhiteSpace(q.CreatedByName))
        {
            preparedName = q.CreatedByName;
            preparedRole = q.CreatedByName.Equals("admin", StringComparison.OrdinalIgnoreCase) ? "Administrator" : null;
        }
        else
        {
            preparedName = "Authorized Specialist";
            preparedRole = null;
        }

        var reviewedName = q.ReviewedByStaff?.StaffName ?? string.Empty;
        var reviewedRole = q.ReviewedByStaff?.Expertise;

        const string approvedName = "Admin";
        const string approvedRole = "";

        // Clean customer-facing base quotation number (strip -R\d+ revision suffix)
        var customerFacingQuoteNum = !string.IsNullOrWhiteSpace(q.QuotationNumber)
            ? System.Text.RegularExpressions.Regex.Replace(q.QuotationNumber, @"-R\d+$", "", System.Text.RegularExpressions.RegexOptions.IgnoreCase)
            : string.Empty;

        return new QuotationPdfViewModel
        {
            CompanyName = !string.IsNullOrWhiteSpace(company.CompanyName) ? company.CompanyName : "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            CompanyAddress = !string.IsNullOrWhiteSpace(company.Address) ? company.Address : "Musaffah 32, Abu Dhabi, United Arab Emirates",
            CompanyCity = !string.IsNullOrWhiteSpace(company.City) ? company.City : "Abu Dhabi",
            CompanyPhone = !string.IsNullOrWhiteSpace(company.ContactPhone) ? company.ContactPhone : "+971 55 962 0032",
            CompanyEmail = !string.IsNullOrWhiteSpace(company.ContactEmail) ? company.ContactEmail : "admin@magnavoltuae.com",
            CompanyWebsite = !string.IsNullOrWhiteSpace(company.Website) ? company.Website : "magnavoltuae.com",
            TradeLicenseNumber = !string.IsNullOrWhiteSpace(company.TradeLicenseNumber) ? company.TradeLicenseNumber : "CN-6650361",
            CompanyTrn = company.TrnNumber ?? string.Empty,
            LogoUrl = company.LogoUrl ?? string.Empty,

            HasBankConfigured = !string.IsNullOrWhiteSpace(company.Iban),
            BankName = company.BankName ?? string.Empty,
            BankAccountName = company.BankAccountName ?? string.Empty,
            BankAccountNumber = company.BankAccountNumber ?? string.Empty,
            Iban = company.Iban ?? string.Empty,
            Currency = !string.IsNullOrWhiteSpace(company.DefaultCurrency) ? company.DefaultCurrency : "AED",
            BankBranch = company.BankBranch ?? string.Empty,
            SwiftCode = company.SwiftCode ?? string.Empty,

            QuotationNumber = customerFacingQuoteNum,
            IsCommercialQuotation = isCommercial,
            RevisionText = string.Empty, // Customer-facing PDF hides internal revision metadata
            StatusText = q.Status.ToString(),
            IssueDate = q.CreatedAt,
            ValidUntil = q.ValidUntil,

            CustomerName = q.CustomerNameSnapshot ?? (customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : (q.ServiceRequest?.ContactPerson ?? string.Empty)),
            ClientCompanyName = q.CompanyNameSnapshot ?? clientComp?.CompanyName ?? (q.ServiceRequest?.BusinessName ?? string.Empty),
            CustomerPhone = q.PhoneSnapshot ?? customer?.Phone ?? (q.ServiceRequest?.CustomerPhone ?? string.Empty),
            CustomerEmail = q.CustomerEmailSnapshot ?? customer?.Email ?? string.Empty,
            ClientTrn = q.CustomerTrnSnapshot ?? clientComp?.TrnNumber ?? string.Empty,
            ServiceAddress = q.ServiceAddressSnapshot ?? q.ServiceRequest?.ServiceAddress ?? (clientComp?.Address ?? string.Empty),

            ServiceTicketRef = q.ServiceRequest?.ReferenceCode ?? string.Empty,
            LinkedQuotationRef = q.QuotationNumber,
            ProjectName = q.ProjectName ?? string.Empty,
            CustomerReference = q.CustomerReference ?? string.Empty,
            AttentionTo = q.AttentionTo ?? string.Empty,

            PaymentTerms = q.PaymentTerms ?? string.Empty,
            DeliveryTerms = q.DeliveryTerms ?? string.Empty,
            DeliveryTimeline = q.DeliveryTimeline ?? string.Empty,
            InstallationScope = q.InstallationScope ?? string.Empty,
            Exclusions = q.Exclusions ?? string.Empty,
            GeneralTerms = q.GeneralTerms ?? string.Empty,
            CurrencyCode = q.CurrencyCode ?? "AED",

            LeadEngineerName = assignedSpecialist,
            ScopeSummary = q.ScopeSummary ?? q.ServiceRequest?.ProblemDescription ?? q.ProjectName ?? string.Empty,
            DiagnosticFindings = q.DiagnosticFindingsSnapshot ?? q.ServiceRequest?.DiagnosticFindings ?? string.Empty,
            RecommendedScope = q.RecommendedScopeSnapshot ?? q.ServiceRequest?.RecommendedScope ?? string.Empty,
            WarrantyFormatted = q.WarrantyDuration > 0 
                ? $"{q.WarrantyDuration} {(!string.IsNullOrWhiteSpace(q.WarrantyUnit) ? q.WarrantyUnit : "Days")}{(!string.IsNullOrWhiteSpace(q.WarrantyDescription) ? $" — {q.WarrantyDescription}" : string.Empty)}" 
                : (string.IsNullOrWhiteSpace(q.WarrantyDescription) ? string.Empty : q.WarrantyDescription),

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

            // Authorization & Signatories
            PreparedByName = preparedName,
            PreparedByRole = preparedRole ?? string.Empty,
            ReviewedByName = reviewedName,
            ReviewedByRole = reviewedRole ?? string.Empty,
            ApprovedByName = approvedName,
            ApprovedByRole = approvedRole,

            Items = items
        };
    }

    private static InvoicePdfViewModel MapToInvoiceViewModel(Invoice inv, ServiceRequest? serviceRequest, Company company, User? creatorUser)
    {
        var customer = serviceRequest?.Customer ?? inv.Customer;
        var clientComp = customer?.Company;
        var isCommercial = inv.InvoiceType == InvoiceType.Commercial;

        var hasBankOverride = inv.HasBankOverride && !string.IsNullOrWhiteSpace(inv.OverrideIban);
        var hasCompanyBank = !string.IsNullOrWhiteSpace(company.Iban);
        var hasBankConfigured = hasBankOverride || hasCompanyBank;

        var bankName = hasBankOverride ? (inv.OverrideBankName ?? string.Empty) : (hasCompanyBank ? (company.BankName ?? string.Empty) : string.Empty);
        var bankAccountName = hasBankOverride ? (inv.OverrideBankAccountName ?? string.Empty) : (hasCompanyBank ? (company.BankAccountName ?? string.Empty) : string.Empty);
        var iban = hasBankOverride ? (inv.OverrideIban ?? string.Empty) : (hasCompanyBank ? (company.Iban ?? string.Empty) : string.Empty);
        var swiftCode = hasBankOverride ? (inv.OverrideSwiftCode ?? string.Empty) : (hasCompanyBank ? (company.SwiftCode ?? string.Empty) : string.Empty);
        var bankAccountNumber = hasCompanyBank ? (company.BankAccountNumber ?? string.Empty) : string.Empty;
        var bankBranch = hasCompanyBank ? (company.BankBranch ?? string.Empty) : string.Empty;
        var currency = !string.IsNullOrWhiteSpace(company.DefaultCurrency) ? company.DefaultCurrency : "AED";

        var latestPayment = inv.Payments?.OrderByDescending(p => p.PaymentDate).FirstOrDefault();

        var compSignatory = company.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(company.ManagerName) ? company.ManagerName : company.OwnerName)
            : (!string.IsNullOrWhiteSpace(company.OwnerName) ? company.OwnerName : company.ManagerName);

        var compSignatoryRole = company.DocumentSignatory == "Manager"
            ? (!string.IsNullOrWhiteSpace(company.ManagerDesignation) ? company.ManagerDesignation : "General Manager")
            : (!string.IsNullOrWhiteSpace(company.OwnerDesignation) ? company.OwnerDesignation : "Managing Director");

        // 1. Resolve Creator Name & Legitimate Role (No Fabricated Roles!)
        string preparedName;
        string? preparedRole = null;

        if (inv.PreparedByStaff != null)
        {
            preparedName = inv.PreparedByStaff.StaffName;
            preparedRole = !string.IsNullOrWhiteSpace(inv.PreparedByStaff.Expertise) ? inv.PreparedByStaff.Expertise : "Technician";
        }
        else if (creatorUser?.StaffMember != null)
        {
            preparedName = creatorUser.StaffMember.StaffName;
            preparedRole = !string.IsNullOrWhiteSpace(creatorUser.StaffMember.Expertise) ? creatorUser.StaffMember.Expertise : "Technician";
        }
        else if (creatorUser != null && (creatorUser.Role == "Admin" || creatorUser.Username.Equals("admin", StringComparison.OrdinalIgnoreCase)))
        {
            preparedName = !string.IsNullOrWhiteSpace(inv.CreatedByName) ? inv.CreatedByName : creatorUser.Username;
            preparedRole = "Administrator";
        }
        else if (!string.IsNullOrWhiteSpace(inv.CreatedByName))
        {
            preparedName = inv.CreatedByName;
            preparedRole = inv.CreatedByName.Equals("admin", StringComparison.OrdinalIgnoreCase) ? "Administrator" : null;
        }
        else
        {
            preparedName = "Authorized Specialist";
            preparedRole = null;
        }

        // 2. Resolve Assigned Specialist on Ticket
        var techOnTicket = inv.TechnicianNameSnapshot ?? serviceRequest?.AssignedStaffMember?.StaffName;
        var assignedSpecialist = !string.IsNullOrWhiteSpace(techOnTicket) ? techOnTicket : "Unassigned";

        var reviewedName = inv.ReviewedByStaff?.StaffName ?? string.Empty;
        var reviewedRole = inv.ReviewedByStaff?.Expertise;

        const string approvedName = "Admin";
        const string approvedRole = "";

        var invoiceItems = inv.Items?.Select((item, idx) =>
        {
            var isLabor = !isCommercial && item.PartId == null;

            return new InvoicePdfItemViewModel(
                idx + 1,
                item.ItemDescription,
                item.Quantity,
                item.UnitPrice,
                item.TotalPrice,
                isLabor,
                null,
                null,
                null,
                "PCS",
                0.00m
            );
        }).ToList() ?? new List<InvoicePdfItemViewModel>();

        var sparePartsSubtotal = invoiceItems.Where(i => !i.IsLabor).Sum(i => i.TotalPriceAed);
        var laborSubtotal = invoiceItems.Where(i => i.IsLabor).Sum(i => i.TotalPriceAed);

        return new InvoicePdfViewModel
        {
            CompanyName = !string.IsNullOrWhiteSpace(company.CompanyName) ? company.CompanyName : "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            CompanyAddress = !string.IsNullOrWhiteSpace(company.Address) ? company.Address : "Musaffah 32, Abu Dhabi, United Arab Emirates",
            CompanyCity = !string.IsNullOrWhiteSpace(company.City) ? company.City : "Abu Dhabi",
            CompanyPhone = !string.IsNullOrWhiteSpace(company.ContactPhone) ? company.ContactPhone : "+971 55 962 0032",
            CompanyEmail = !string.IsNullOrWhiteSpace(company.ContactEmail) ? company.ContactEmail : "admin@magnavoltuae.com",
            CompanyWebsite = !string.IsNullOrWhiteSpace(company.Website) ? company.Website : "magnavoltuae.com",
            TradeLicenseNumber = !string.IsNullOrWhiteSpace(company.TradeLicenseNumber) ? company.TradeLicenseNumber : "CN-6650361",
            CompanyTrn = company.TrnNumber ?? string.Empty,
            LogoUrl = company.LogoUrl ?? string.Empty,

            InvoiceNumber = inv.InvoiceNumber,
            InvoiceType = inv.InvoiceType.ToString(),
            IsCommercialInvoice = isCommercial,
            InvoiceStatusText = inv.Status switch
            {
                InvoiceStatus.Draft => "Draft",
                InvoiceStatus.Issued => "Issued",
                InvoiceStatus.PartiallyPaid => "Partially Paid",
                InvoiceStatus.Paid => "Paid",
                InvoiceStatus.Overdue => "Overdue",
                InvoiceStatus.Cancelled => "Cancelled",
                _ => inv.Status.ToString()
            },
            IsPaid = inv.Status == InvoiceStatus.Paid,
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
            LinkedQuotationRef = inv.Quotation?.QuotationNumber ?? string.Empty,
            PaymentTerms = inv.PaymentTerms,
            CurrencyCode = inv.CurrencyCode ?? "AED",

            LeadEngineerName = assignedSpecialist,
            EstimatedDuration = serviceRequest?.EstimatedLaborHours.HasValue == true ? $"{serviceRequest.EstimatedLaborHours.Value} Hours" : string.Empty,
            ScopeSummary = inv.ScopeSummary ?? serviceRequest?.ProblemDescription ?? string.Empty,
            WarrantyFormatted = inv.WarrantyDuration > 0 
                ? $"{inv.WarrantyDuration} {(!string.IsNullOrWhiteSpace(inv.WarrantyUnit) ? inv.WarrantyUnit : "Days")}{(!string.IsNullOrWhiteSpace(inv.WarrantyDescription) ? $" — {inv.WarrantyDescription}" : string.Empty)}" 
                : (string.IsNullOrWhiteSpace(inv.WarrantyDescription) ? string.Empty : inv.WarrantyDescription),

            // Server-Authoritative Commercial Breakdown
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

            // Settlement & Payment Details
            PaymentMethod = latestPayment?.PaymentMethod,
            PaymentDate = latestPayment?.PaymentDate,
            PaymentReference = latestPayment?.PaymentReference,

            // Bank Remittance
            HasBankConfigured = hasBankConfigured,
            BankName = bankName,
            BankAccountName = bankAccountName,
            BankAccountNumber = bankAccountNumber,
            Iban = iban,
            Currency = currency,
            BankBranch = bankBranch,
            SwiftCode = swiftCode,

            // Authorization & Signatories
            PreparedByName = preparedName,
            PreparedByRole = preparedRole ?? string.Empty,
            ReviewedByName = reviewedName,
            ReviewedByRole = reviewedRole ?? string.Empty,
            ApprovedByName = approvedName,
            ApprovedByRole = approvedRole,

            Items = invoiceItems
        };
    }

    public async Task<Result<byte[]>> GenerateCustomerSoaPdfAsync(long accountId, string accountType = "Company", DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default)
    {
        var financialService = _serviceProvider.GetRequiredService<IFinancialService>();
        var soaResult = await financialService.GetCustomerSoaAsync(accountId, accountType, from, to, cancellationToken);
        if (soaResult.IsFailure)
        {
            return Result.Failure<byte[]>(soaResult.Error);
        }

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        var doc = new CustomerSoaPdfDocument(
            soaResult.Value,
            primaryCompany?.CompanyName ?? "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            primaryCompany?.Address ?? "Musaffah 32, Abu Dhabi, United Arab Emirates",
            primaryCompany?.TradeLicenseNumber ?? "CN-6650361",
            primaryCompany?.TrnNumber ?? string.Empty,
            primaryCompany?.BankName ?? "RAK Bank",
            primaryCompany?.BankAccountName ?? "Magnavolt Technical Services LLC - S.P.C",
            primaryCompany?.Iban ?? "AE100400000039375724001",
            primaryCompany?.SwiftCode ?? string.Empty,
            primaryCompany?.BankAccountNumber ?? "0393735724001",
            primaryCompany?.BankBranch ?? "Mussaffah, Abu Dhabi",
            primaryCompany?.DefaultCurrency ?? "AED"
        );

        var bytes = doc.GeneratePdf();
        return Result.Success(bytes);
    }

    public async Task<Result<byte[]>> GenerateOutstandingInvoicesPdfAsync(long accountId, string accountType = "Company", CancellationToken cancellationToken = default)
    {
        var financialService = _serviceProvider.GetRequiredService<IFinancialService>();
        var accountResult = await financialService.GetAccountByIdAsync(accountId, accountType, cancellationToken);
        if (accountResult.IsFailure) return Result.Failure<byte[]>(accountResult.Error);

        var invoicesResult = await financialService.GetOutstandingInvoicesAsync(accountId, accountType, cancellationToken);
        if (invoicesResult.IsFailure) return Result.Failure<byte[]>(invoicesResult.Error);

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        var doc = new OutstandingInvoicesPdfDocument(
            accountResult.Value,
            invoicesResult.Value,
            primaryCompany?.CompanyName ?? "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            primaryCompany?.Address ?? "Musaffah 32, Abu Dhabi, United Arab Emirates",
            primaryCompany?.TradeLicenseNumber ?? "CN-6650361",
            primaryCompany?.TrnNumber ?? string.Empty,
            primaryCompany?.BankName ?? "RAK Bank",
            primaryCompany?.BankAccountName ?? "Magnavolt Technical Services LLC - S.P.C",
            primaryCompany?.Iban ?? "AE100400000039375724001",
            primaryCompany?.SwiftCode ?? string.Empty,
            primaryCompany?.BankAccountNumber ?? "0393735724001",
            primaryCompany?.BankBranch ?? "Mussaffah, Abu Dhabi",
            primaryCompany?.DefaultCurrency ?? "AED"
        );

        var bytes = doc.GeneratePdf();
        return Result.Success(bytes);
    }

    public async Task<Result<byte[]>> GeneratePaymentHistoryPdfAsync(long accountId, string accountType = "Company", DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default)
    {
        var financialService = _serviceProvider.GetRequiredService<IFinancialService>();
        var accountResult = await financialService.GetAccountByIdAsync(accountId, accountType, cancellationToken);
        if (accountResult.IsFailure) return Result.Failure<byte[]>(accountResult.Error);

        var paymentsResult = await financialService.GetPaymentHistoryAsync(accountId, accountType, from, to, cancellationToken);
        if (paymentsResult.IsFailure) return Result.Failure<byte[]>(paymentsResult.Error);

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        var doc = new PaymentHistoryPdfDocument(
            accountResult.Value,
            paymentsResult.Value,
            primaryCompany?.CompanyName ?? "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            primaryCompany?.Address ?? "Musaffah 32, Abu Dhabi, United Arab Emirates",
            primaryCompany?.TradeLicenseNumber ?? "CN-6650361",
            primaryCompany?.TrnNumber ?? string.Empty
        );

        var bytes = doc.GeneratePdf();
        return Result.Success(bytes);
    }

    public async Task<Result<byte[]>> GenerateWorkHistoryPdfAsync(long accountId, string accountType = "Company", DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default)
    {
        var financialService = _serviceProvider.GetRequiredService<IFinancialService>();
        var accountResult = await financialService.GetAccountByIdAsync(accountId, accountType, cancellationToken);
        if (accountResult.IsFailure) return Result.Failure<byte[]>(accountResult.Error);

        var workResult = await financialService.GetWorkHistoryAsync(accountId, accountType, from, to, cancellationToken);
        if (workResult.IsFailure) return Result.Failure<byte[]>(workResult.Error);

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);
        var doc = new WorkHistoryPdfDocument(
            accountResult.Value,
            workResult.Value,
            primaryCompany?.CompanyName ?? "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            primaryCompany?.Address ?? "Musaffah 32, Abu Dhabi, United Arab Emirates",
            primaryCompany?.TradeLicenseNumber ?? "CN-6650361",
            primaryCompany?.TrnNumber ?? string.Empty
        );

        var bytes = doc.GeneratePdf();
        return Result.Success(bytes);
    }

    private async Task<long?> GetEffectiveTechnicianStaffIdAsync(CancellationToken cancellationToken)
    {
        if (_currentUserService.StaffMemberId.HasValue)
        {
            return _currentUserService.StaffMemberId.Value;
        }

        if (_currentUserService.UserId.HasValue)
        {
            var staff = await _dbContext.StaffMembers
                .AsNoTracking()
                .FirstOrDefaultAsync(s => s.UserId == _currentUserService.UserId.Value && s.IsActive, cancellationToken);
            return staff?.Id;
        }

        return null;
    }
}
