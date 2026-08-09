using Magnavolt.Application.Common.Models;
using Magnavolt.Application.SparePartsOrders;

namespace Magnavolt.Application.Common.Interfaces;

public interface ISparePartsOrderService
{
    Task<Result<PublicPartsOrderResultDto>> CreatePublicSparePartsOrderAsync(CreatePublicSparePartsOrderDto request, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<SparePartsOrderDto>>> GetAdminSparePartsOrdersAsync(string? searchTerm, string? status, string? paymentStatus, CancellationToken cancellationToken = default);
    Task<Result<SparePartsOrderDetailDto>> GetAdminSparePartsOrderByIdAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<SparePartsOrderDetailDto>> UpdateSparePartsOrderStatusAsync(long id, UpdateSparePartsOrderStatusDto request, CancellationToken cancellationToken = default);
    Task<Result<SparePartsOrderDetailDto>> RecordSparePartsPaymentAsync(long id, RecordSparePartsPaymentDto request, CancellationToken cancellationToken = default);
}
