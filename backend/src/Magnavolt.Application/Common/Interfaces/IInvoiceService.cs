using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Invoices;

namespace Magnavolt.Application.Common.Interfaces;

public interface IInvoiceService
{
    Task<Result<InvoiceDto>> CreateFromQuotationAsync(CreateInvoiceDto request, CancellationToken cancellationToken = default);
    Task<Result<InvoiceDto>> CreateCommercialInvoiceAsync(CreateCommercialInvoiceDto request, CancellationToken cancellationToken = default);
    Task<Result<InvoiceDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<InvoiceDto>>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Result<InvoiceDto>> UpdateStatusAsync(long id, UpdateInvoiceStatusDto request, CancellationToken cancellationToken = default);
    Task<Result<InvoiceDto>> UpdateDetailsAsync(long id, UpdateInvoiceDetailsDto request, CancellationToken cancellationToken = default);
    Task<Result<InvoiceDto>> UpdateCommercialAsync(long id, UpdateInvoiceCommercialDto request, CancellationToken cancellationToken = default);
    Task<Result<InvoiceDto>> FinalizeAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<InvoiceDto>> RecordPaymentAsync(long id, CreateInvoicePaymentDto request, CancellationToken cancellationToken = default);
}
