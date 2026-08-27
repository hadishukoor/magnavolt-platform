using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Quotations;
using Magnavolt.Application.ServiceRequests;

namespace Magnavolt.Application.Common.Interfaces;

public interface IQuotationService
{
    Task<Result<QuotationDto>> CreateAsync(CreateQuotationDto request, CancellationToken cancellationToken = default);
    Task<Result<QuotationDto>> CreateCommercialAsync(CreateCommercialQuotationDto request, CancellationToken cancellationToken = default);
    Task<Result<QuotationDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<QuotationDto>>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Result<QuotationDto>> UpdateAsync(long id, CreateQuotationDto request, CancellationToken cancellationToken = default);
    Task<Result<QuotationDto>> UpdateStatusAsync(long id, UpdateQuotationStatusDto request, CancellationToken cancellationToken = default);
    Task<Result<QuotationDto>> UpdateCommercialAsync(long id, UpdateQuotationCommercialDto request, CancellationToken cancellationToken = default);
    Task<Result<QuotationDto>> UpdateCommercialQuotationAsync(long id, CreateCommercialQuotationDto request, CancellationToken cancellationToken = default);
    Task<Result<QuotationDto>> ReviseAsync(long id, CreateQuotationDto request, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<ServiceRequestDto>>> GetEligibleServiceRequestsForQuotationAsync(CancellationToken cancellationToken = default);
}
