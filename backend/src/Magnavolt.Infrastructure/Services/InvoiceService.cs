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
        var paymentTerms = string.IsNullOrWhiteSpace(request.PaymentTerms) ? "Net 30 Days" : request.PaymentTerms;

        // 4. 100% Immutable Snapshot Copy from Quotation Items to Invoice Items
        var invoiceItems = quotation.Items.Select(qi => new InvoiceItem
        {
            ItemDescription = qi.ItemDescription,
            Quantity = qi.Quantity,
            UnitPrice = qi.UnitPrice,
            TotalPrice = qi.TotalPrice
        }).ToList();

        var invoice = new Invoice
        {
            InvoiceNumber = invoiceNumber,
            QuotationId = quotation.Id,
            Status = InvoiceStatus.Issued,
            PaymentTerms = paymentTerms,
            CurrencyCode = "AED",
            Subtotal = quotation.Subtotal,
            GrandTotal = quotation.GrandTotal,
            IssuedAt = DateTime.UtcNow,
            CreatedAt = DateTime.UtcNow,
            Items = invoiceItems
        };

        _dbContext.Invoices.Add(invoice);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(invoice, quotation, quotation.ServiceRequest, quotation.ServiceRequest.Customer, quotation.ServiceRequest.Customer.Company));
    }

    public async Task<Result<InvoiceDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
            .AsNoTracking()
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
                        .ThenInclude(c => c.Company)
            .Include(i => i.Items)
            .FirstOrDefaultAsync(i => i.Id == id, cancellationToken);

        if (invoice is null)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.NotFound", $"Invoice with ID {id} was not found."));
        }

        return Result.Success(MapToDto(invoice, invoice.Quotation, invoice.Quotation.ServiceRequest, invoice.Quotation.ServiceRequest.Customer, invoice.Quotation.ServiceRequest.Customer.Company));
    }

    public async Task<Result<IReadOnlyList<InvoiceDto>>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var invoices = await _dbContext.Invoices
            .AsNoTracking()
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
                        .ThenInclude(c => c.Company)
            .Include(i => i.Items)
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync(cancellationToken);

        var dtos = invoices.Select(i => MapToDto(i, i.Quotation, i.Quotation.ServiceRequest, i.Quotation.ServiceRequest.Customer, i.Quotation.ServiceRequest.Customer.Company)).ToList();
        return Result.Success<IReadOnlyList<InvoiceDto>>(dtos);
    }

    public async Task<Result<InvoiceDto>> UpdateStatusAsync(long id, UpdateInvoiceStatusDto request, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
                        .ThenInclude(c => c.Company)
            .Include(i => i.Items)
            .FirstOrDefaultAsync(i => i.Id == id, cancellationToken);

        if (invoice is null)
        {
            return Result.Failure<InvoiceDto>(new Error("Invoice.NotFound", $"Invoice with ID {id} was not found."));
        }

        invoice.Status = request.Status;

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(invoice, invoice.Quotation, invoice.Quotation.ServiceRequest, invoice.Quotation.ServiceRequest.Customer, invoice.Quotation.ServiceRequest.Customer.Company));
    }

    private static InvoiceDto MapToDto(Invoice invoice, Quotation quotation, ServiceRequest sr, Customer customer, Company? company)
    {
        var customerName = $"{customer.FirstName} {customer.LastName}";
        var companyName = company?.CompanyName;

        var itemDtos = invoice.Items?.Select(i => new InvoiceItemDto(
            i.Id,
            i.ItemDescription,
            i.Quantity,
            i.UnitPrice,
            i.TotalPrice
        )).ToList() ?? new List<InvoiceItemDto>();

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
            invoice.Subtotal,
            invoice.GrandTotal,
            invoice.IssuedAt,
            itemDtos,
            invoice.CreatedAt
        );
    }
}
