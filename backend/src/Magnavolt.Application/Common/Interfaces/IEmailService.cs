using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Notifications;

namespace Magnavolt.Application.Common.Interfaces;

public interface IEmailService
{
    Task<Result<EmailDeliveryResultDto>> SendQuotationEmailAsync(long quotationId, SendEmailRequestDto request, CancellationToken cancellationToken = default);
    Task<Result<EmailDeliveryResultDto>> SendInvoiceEmailAsync(long invoiceId, SendEmailRequestDto request, CancellationToken cancellationToken = default);
}
