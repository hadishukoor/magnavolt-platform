using Magnavolt.Application.Common.Models;

namespace Magnavolt.Application.Common.Interfaces;

public interface IPdfService
{
    Task<Result<byte[]>> GenerateQuotationPdfAsync(long quotationId, CancellationToken cancellationToken = default);
    Task<Result<byte[]>> GenerateInvoicePdfAsync(long invoiceId, CancellationToken cancellationToken = default);
}
