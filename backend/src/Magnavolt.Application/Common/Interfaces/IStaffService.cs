using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Staff;

namespace Magnavolt.Application.Common.Interfaces;

public interface IStaffService
{
    Task<Result<StaffMemberDto>> CreateAsync(CreateStaffMemberDto request, CancellationToken cancellationToken = default);
    Task<Result<StaffMemberDto>> UpdateAsync(long id, UpdateStaffMemberDto request, CancellationToken cancellationToken = default);
    Task<Result<StaffMemberDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<StaffMemberDto>>> GetAllAsync(bool includeInactive = false, CancellationToken cancellationToken = default);
    Task<Result<bool>> DeleteAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<bool>> DeactivateAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<bool>> ReactivateAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<bool>> PermanentDeleteAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<StaffLifecycleStatusDto>> GetLifecycleStatusAsync(long id, CancellationToken cancellationToken = default);
    Task<Result> RevokeStaffSessionsAsync(long staffId, string? ipAddress = null, CancellationToken cancellationToken = default);
}
