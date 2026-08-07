using Microsoft.EntityFrameworkCore;
using QuestPDF.Fluent;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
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
            .FirstOrDefaultAsync(q => q.Id == quotationId, cancellationToken);

        if (quotation == null)
        {
            return Result.Failure<byte[]>(new Error("Quotation.NotFound", $"Quotation with ID {quotationId} was not found."));
        }

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);

        var document = new QuotationPdfDocument(quotation, primaryCompany);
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
            .FirstOrDefaultAsync(i => i.Id == invoiceId, cancellationToken);

        if (invoice == null)
        {
            return Result.Failure<byte[]>(new Error("Invoice.NotFound", $"Invoice with ID {invoiceId} was not found."));
        }

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);

        var document = new InvoicePdfDocument(invoice, primaryCompany);
        var pdfBytes = document.GeneratePdf();

        return Result.Success(pdfBytes);
    }

    private async Task<Company> GetPrimaryCompanyAsync(CancellationToken cancellationToken)
    {
        var company = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
        if (company != null)
        {
            return company;
        }

        // Fallback Primary Company details if database table has no rows
        return new Company
        {
            Id = 1,
            CompanyName = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            Address = "Industrial Area 1, Jebel Ali / Mussafah",
            City = "Dubai / Abu Dhabi",
            TrnNumber = "100293847500003",
            TradeLicenseNumber = "CN-1092834"
        };
    }
}
