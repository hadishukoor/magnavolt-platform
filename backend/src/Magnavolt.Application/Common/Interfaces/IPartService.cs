using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Parts;

namespace Magnavolt.Application.Common.Interfaces;

public interface IPartService
{
    Task<Result<PartDto>> CreateAsync(CreatePartDto request, CancellationToken cancellationToken = default);
    Task<Result<PartDto>> UpdateAsync(long id, UpdatePartDto request, CancellationToken cancellationToken = default);
    Task<Result<PartDto>> UpdateStockQuantityAsync(long id, UpdateStockQuantityDto request, CancellationToken cancellationToken = default);
    Task<Result<PartDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<PartDto>>> GetAllAsync(PartFilterDto filter, CancellationToken cancellationToken = default);
    Task<Result<BulkImportResultDto>> BulkImportAsync(BulkCreatePartsDto request, CancellationToken cancellationToken = default);
    Task<Result<BulkSyncResultDto>> BulkSyncAsync(BulkSyncPartsDto request, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<StockMovementDto>>> GetStockMovementsAsync(long partId, CancellationToken cancellationToken = default);
    Task<Result> DeleteAsync(long id, CancellationToken cancellationToken = default);
}
