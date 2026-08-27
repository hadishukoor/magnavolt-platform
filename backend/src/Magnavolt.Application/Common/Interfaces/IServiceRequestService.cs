using System.Collections.Generic;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.QuickFix;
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
    Task<Result<ServiceRequestCompletionResultDto>> CompleteAndInvoiceAsync(long id, CompleteAndInvoiceServiceRequestDto request, CancellationToken cancellationToken = default);
    Task<Result<QuickFixResultDto>> CompleteAsQuickFixAsync(long id, CompleteAsQuickFixDto request, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> CompleteAsync(long id, CompleteServiceRequestDto request, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> StartWorkAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> FinishWorkAsync(long id, CompleteServiceRequestDto? request = null, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> SaveAsCustomerAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<ServiceRequestActivityDto>>> GetActivitiesAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> AdminOverrideAsync(long id, AdminOverrideRequestDto request, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> UpdateAsync(long id, UpdateServiceRequestDto request, CancellationToken cancellationToken = default);
    Task<Result> DeleteAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestDto>> UpdateLocationAsync(long id, UpdateServiceRequestLocationDto request, CancellationToken cancellationToken = default);

    // Spare Parts Management on Service Request
    Task<Result<IReadOnlyList<ServiceRequestPartDto>>> GetPartsAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestPartDto>> AddPartAsync(long id, AddServiceRequestPartDto request, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestPartDto>> UpdatePartAsync(long id, long partItemId, UpdateServiceRequestPartDto request, CancellationToken cancellationToken = default);
    Task<Result> RemovePartAsync(long id, long partItemId, CancellationToken cancellationToken = default);
}
