using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Customers;

namespace Magnavolt.Application.Common.Interfaces;

public interface ICustomerService
{
    Task<Result<List<CustomerSearchDto>>> SearchClientsAsync(string? query, string? filter = null, CancellationToken cancellationToken = default);
    Task<Result<CustomerDetailDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<CustomerHistoryDto>> GetCustomerHistoryAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<CustomerDetailDto>> QuickCreateAsync(QuickCreateCustomerDto dto, CancellationToken cancellationToken = default);
    Task<Result<List<CustomerLocationDto>>> GetLocationsAsync(long customerId, CancellationToken cancellationToken = default);
    Task<Result<CustomerLocationDto>> AddLocationAsync(long customerId, CreateCustomerLocationDto dto, CancellationToken cancellationToken = default);
    Task<Result<CustomerDetailDto>> UpdateAsync(long id, UpdateCustomerDto dto, CancellationToken cancellationToken = default);
    Task<Result<bool>> DeleteAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<bool>> ArchiveAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<bool>> UnarchiveAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<bool>> PermanentDeleteAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<BulkCustomerImportPreviewResultDto>> PreviewBulkImportAsync(BulkCustomerImportExecuteRequestDto request, CancellationToken cancellationToken = default);
    Task<Result<BulkCustomerImportExecuteResultDto>> ExecuteBulkImportAsync(BulkCustomerImportExecuteRequestDto request, CancellationToken cancellationToken = default);
}
