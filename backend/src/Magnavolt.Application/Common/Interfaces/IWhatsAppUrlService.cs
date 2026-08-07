using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Notifications;

namespace Magnavolt.Application.Common.Interfaces;

public interface IWhatsAppUrlService
{
    Task<Result<WhatsAppUrlResponseDto>> GenerateQuotationWhatsAppUrlAsync(long quotationId, CancellationToken cancellationToken = default);
    Task<Result<WhatsAppUrlResponseDto>> GenerateInvoiceWhatsAppUrlAsync(long invoiceId, CancellationToken cancellationToken = default);
}
