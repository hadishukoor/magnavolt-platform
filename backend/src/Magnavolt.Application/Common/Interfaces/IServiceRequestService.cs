using Magnavolt.Application.Common.Models;
using Magnavolt.Application.ServiceRequests;

namespace Magnavolt.Application.Common.Interfaces;

public interface IServiceRequestService
{
    Task<Result<ServiceRequestDto>> CreateAsync(CreateServiceRequestDto request, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<ServiceRequestDto>>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> UpdateStatusAsync(long id, UpdateServiceRequestStatusDto request, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> AssignStaffAsync(long id, AssignStaffDto request, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> RecordDiagnosisAsync(long id, RecordDiagnosisDto request, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> CompleteAsync(long id, CompleteServiceRequestDto request, CancellationToken cancellationToken = default);
}
