using Magnavolt.Application.Common.Models;

namespace Magnavolt.Application.Common.Interfaces;

public interface IPdfService
{
    Task<Result<byte[]>> GenerateQuotationPdfAsync(long quotationId, CancellationToken cancellationToken = default);
    Task<Result<byte[]>> GenerateInvoicePdfAsync(long invoiceId, CancellationToken cancellationToken = default);
    Task<Result<byte[]>> GenerateCustomerSoaPdfAsync(long accountId, string accountType = "Company", DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default);
    Task<Result<byte[]>> GenerateOutstandingInvoicesPdfAsync(long accountId, string accountType = "Company", CancellationToken cancellationToken = default);
    Task<Result<byte[]>> GeneratePaymentHistoryPdfAsync(long accountId, string accountType = "Company", DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default);
    Task<Result<byte[]>> GenerateWorkHistoryPdfAsync(long accountId, string accountType = "Company", DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default);
}
