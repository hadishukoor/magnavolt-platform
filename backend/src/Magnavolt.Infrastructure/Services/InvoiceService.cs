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

    public InvoiceService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<InvoiceDto>> CreateFromQuotationAsync(CreateInvoiceDto request, CancellationToken cancellationToken = default)
    {
        var quotation = await _dbContext.Quotations
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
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

        // 1. Approved Quotation Guard
        if (quotation.Status != QuotationStatus.Approved)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.QuotationNotApproved", "Invoices can only be generated from approved quotations."));
        }

        // 2. Zero-Item Guard
        if (quotation.Items is null || quotation.Items.Count == 0)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.EmptyQuotationItems", "Cannot generate an invoice for a quotation with no items."));
        }

        // 3. 1-to-1 Conversion Guard
        var alreadyInvoiced = await _dbContext.Invoices
            .AnyAsync(i => i.QuotationId == quotation.Id, cancellationToken);

        if (alreadyInvoiced)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.AlreadyInvoiced", "An invoice has already been generated for this quotation."));
        }

        var currentYear = DateTime.UtcNow.Year;
        var countThisYear = await _dbContext.Invoices
            .CountAsync(i => i.CreatedAt.Year == currentYear, cancellationToken);

        var invoiceNumber = $"INV-{currentYear}-{(countThisYear + 1):D4}";
        var paymentTerms = string.IsNullOrWhiteSpace(request.PaymentTerms) ? quotation.PaymentTerms : request.PaymentTerms;

        // 4. 100% Immutable Permanent Snapshot from Quotation to Invoice
        var invoiceItems = quotation.Items.Select(qi => new InvoiceItem
        {
            ItemDescription = qi.ItemDescription,
            Quantity = qi.Quantity,
            UnitPrice = qi.UnitPrice,
            TotalPrice = qi.TotalPrice
        }).ToList();

        var issuedAt = DateTime.UtcNow;
        var dueDate = request.DueDate ?? issuedAt.AddDays(30);

        var invoice = new Invoice
        {
            InvoiceNumber = invoiceNumber,
            QuotationId = quotation.Id,
            Status = InvoiceStatus.Issued,
            PaymentTerms = paymentTerms,
            CurrencyCode = "AED",
            Subtotal = quotation.Subtotal,
            GrandTotal = quotation.GrandTotal,
            AmountPaid = 0.00m,
            BalanceDue = quotation.GrandTotal,
            IssuedAt = issuedAt,
            DueDate = dueDate,
            WarrantyDuration = quotation.WarrantyDuration > 0 ? quotation.WarrantyDuration : 90,
            WarrantyUnit = !string.IsNullOrWhiteSpace(quotation.WarrantyUnit) ? quotation.WarrantyUnit : "Days",
            WarrantyDescription = !string.IsNullOrWhiteSpace(quotation.WarrantyDescription) ? quotation.WarrantyDescription : "Commercial warranty on OEM spare parts & workmanship",
            ScopeSummary = quotation.ScopeSummary ?? quotation.ServiceRequest.ProblemDescription,
            Notes = quotation.Notes,
            PreparedByStaffId = request.PreparedByStaffId ?? quotation.PreparedByStaffId,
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
        await _dbContext.SaveChangesAsync(cancellationToken);

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        return Result.Success(MapToDto(invoice, quotation, quotation.ServiceRequest, quotation.ServiceRequest.Customer, quotation.ServiceRequest.Customer.Company, primaryCompany));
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

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        return Result.Success(MapToDto(invoice, invoice.Quotation, invoice.Quotation.ServiceRequest, invoice.Quotation.ServiceRequest.Customer, invoice.Quotation.ServiceRequest.Customer.Company, primaryCompany));
    }

    public async Task<Result<IReadOnlyList<InvoiceDto>>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var invoices = await _dbContext.Invoices
            .AsNoTracking()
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
            .Include(i => i.Items)
            .Include(i => i.Payments)
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync(cancellationToken);

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        var dtos = invoices.Select(i => MapToDto(i, i.Quotation, i.Quotation.ServiceRequest, i.Quotation.ServiceRequest.Customer, i.Quotation.ServiceRequest.Customer.Company, primaryCompany)).ToList();
        return Result.Success<IReadOnlyList<InvoiceDto>>(dtos);
    }

    public async Task<Result<InvoiceDto>> UpdateStatusAsync(long id, UpdateInvoiceStatusDto request, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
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
            .Include(i => i.Items)
            .Include(i => i.Payments)
            .FirstOrDefaultAsync(i => i.Id == id, cancellationToken);

        if (invoice is null)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.NotFound", $"Invoice with ID {id} was not found."));
        }

        // Restrict arbitrary manual status bypass to Paid without full payment
        if (request.Status == InvoiceStatus.Paid && invoice.AmountPaid < invoice.GrandTotal)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.InconsistentStatus", "Invoice status cannot be manually set to Paid without full recorded payments."));
        }

        invoice.Status = request.Status;
        await _dbContext.SaveChangesAsync(cancellationToken);

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        return Result.Success(MapToDto(invoice, invoice.Quotation, invoice.Quotation.ServiceRequest, invoice.Quotation.ServiceRequest.Customer, invoice.Quotation.ServiceRequest.Customer.Company, primaryCompany));
    }

    public async Task<Result<InvoiceDto>> RecordPaymentAsync(long id, CreateInvoicePaymentDto request, CancellationToken cancellationToken = default)
    {
        if (request.Amount <= 0)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.InvalidPaymentAmount", "Payment amount must be greater than zero."));
        }

        var invoice = await _dbContext.Invoices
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
            .Include(i => i.Items)
            .Include(i => i.Payments)
            .FirstOrDefaultAsync(i => i.Id == id, cancellationToken);

        if (invoice is null)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.NotFound", $"Invoice with ID {id} was not found."));
        }

        var currentAmountPaid = invoice.Payments.Sum(p => p.Amount);
        var currentBalanceDue = Math.Max(0.00m, invoice.GrandTotal - currentAmountPaid);

        if (request.Amount > currentBalanceDue)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.ExceedsBalance", $"Payment amount (AED {request.Amount:N2}) exceeds current balance due (AED {currentBalanceDue:N2})."));
        }

        var paymentDate = request.PaymentDate ?? DateTime.UtcNow;
        var payment = new InvoicePayment
        {
            InvoiceId = invoice.Id,
            Amount = request.Amount,
            PaymentDate = paymentDate,
            PaymentMethod = !string.IsNullOrWhiteSpace(request.PaymentMethod) ? request.PaymentMethod : "Bank Transfer",
            PaymentReference = request.PaymentReference,
            Notes = request.Notes,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.InvoicePayments.Add(payment);

        var newAmountPaid = currentAmountPaid + request.Amount;
        var newBalanceDue = Math.Max(0.00m, invoice.GrandTotal - newAmountPaid);

        invoice.AmountPaid = newAmountPaid;
        invoice.BalanceDue = newBalanceDue;

        if (newAmountPaid >= invoice.GrandTotal)
        {
            invoice.Status = InvoiceStatus.Paid;
        }
        else if (newAmountPaid > 0)
        {
            invoice.Status = InvoiceStatus.PartiallyPaid;
        }
        else
        {
            invoice.Status = InvoiceStatus.Issued;
        }

        var auditLog = new AuditLog
        {
            EntityName = "Invoice",
            EntityId = invoice.Id,
            Action = $"Recorded payment of AED {request.Amount:N2} via {payment.PaymentMethod} for Invoice {invoice.InvoiceNumber}. New balance due: AED {newBalanceDue:N2}.",
            PerformedByUserId = 1,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        return Result.Success(MapToDto(invoice, invoice.Quotation, invoice.Quotation.ServiceRequest, invoice.Quotation.ServiceRequest.Customer, invoice.Quotation.ServiceRequest.Customer.Company, primaryCompany));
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
        if (request.PreparedByStaffId.HasValue) invoice.PreparedByStaffId = request.PreparedByStaffId.Value;
        if (request.ReviewedByStaffId.HasValue) invoice.ReviewedByStaffId = request.ReviewedByStaffId.Value;
        if (request.ApprovedByStaffId.HasValue) invoice.ApprovedByStaffId = request.ApprovedByStaffId.Value;

        _dbContext.AuditLogs.Add(new Magnavolt.Core.Entities.AuditLog
        {
            EntityName = "Invoice",
            EntityId = invoice.Id,
            Action = $"Invoice details updated for {invoice.InvoiceNumber} by Administrator (Bank Override: {invoice.HasBankOverride}).",
            PerformedByUserId = 1,
            CreatedAt = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);

        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        return Result.Success(MapToDto(invoice, invoice.Quotation, invoice.Quotation.ServiceRequest, invoice.Quotation.ServiceRequest.Customer, invoice.Quotation.ServiceRequest.Customer.Company, primaryCompany));
    }

    private static InvoiceDto MapToDto(Invoice invoice, Quotation quotation, ServiceRequest sr, Customer customer, Company? company, Company? primaryCompany)
    {
        var customerName = $"{customer.FirstName} {customer.LastName}";
        var companyName = company?.CompanyName;

        var leadEng = sr.AssignedStaffMember?.StaffName ?? "Senior Engineering Specialist";

        // Bank Remittance Resolution: Use Invoice overrides if HasBankOverride is true, otherwise inherit from Primary Company
        var bankName = invoice.HasBankOverride && !string.IsNullOrWhiteSpace(invoice.OverrideBankName)
            ? invoice.OverrideBankName
            : (primaryCompany?.BankName ?? "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)");

        var bankAccountName = invoice.HasBankOverride && !string.IsNullOrWhiteSpace(invoice.OverrideBankAccountName)
            ? invoice.OverrideBankAccountName
            : (primaryCompany?.BankAccountName ?? "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C");

        var iban = invoice.HasBankOverride && !string.IsNullOrWhiteSpace(invoice.OverrideIban)
            ? invoice.OverrideIban
            : (primaryCompany?.Iban ?? "AE48 0260 0000 1234 5678 901");

        var swiftCode = invoice.HasBankOverride && !string.IsNullOrWhiteSpace(invoice.OverrideSwiftCode)
            ? invoice.OverrideSwiftCode
            : (primaryCompany?.SwiftCode ?? "CBDUAE2X");

        var preparedName = invoice.PreparedByStaff?.StaffName ?? "Accounts & Billing";
        var preparedRole = invoice.PreparedByStaff?.Expertise ?? "Billing Specialist";
        var reviewedName = invoice.ReviewedByStaff?.StaffName ?? "Finance Controller";
        var reviewedRole = invoice.ReviewedByStaff?.Expertise ?? "Finance Controller";
        var approvedName = invoice.ApprovedByStaff?.StaffName ?? "General Management";
        var approvedRole = invoice.ApprovedByStaff?.Expertise ?? "General Manager";

        var itemDtos = invoice.Items?.Select(i => new InvoiceItemDto(
            i.Id,
            i.ItemDescription,
            i.Quantity,
            i.UnitPrice,
            i.TotalPrice
        )).ToList() ?? new List<InvoiceItemDto>();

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

        return new InvoiceDto(
            invoice.Id,
            invoice.InvoiceNumber,
            invoice.QuotationId,
            quotation.QuotationNumber,
            quotation.ServiceRequestId,
            sr.CustomerId,
            customerName,
            customer.CompanyId,
            companyName,
            invoice.Status,
            invoice.PaymentTerms,
            invoice.IssuedAt,
            invoice.DueDate,
            invoice.WarrantyDuration,
            invoice.WarrantyUnit ?? "Days",
            invoice.WarrantyDescription ?? "Commercial warranty on OEM spare parts & workmanship",
            invoice.ScopeSummary ?? sr.ProblemDescription,
            leadEng,
            invoice.PreparedByStaffId,
            preparedName,
            preparedRole,
            invoice.ReviewedByStaffId,
            reviewedName,
            reviewedRole,
            invoice.ApprovedByStaffId,
            approvedName,
            approvedRole,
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
            paymentDtos
        );
    }
}
