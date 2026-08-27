namespace Magnavolt.Application.Common.Interfaces;

public interface ICurrentUserService
{
    long? UserId { get; }
    string? Username { get; }
    string? Email { get; }
    string? Role { get; }
    long? StaffMemberId { get; }
    string? SessionId { get; }
    bool IsAuthenticated { get; }
    bool IsAdmin { get; }
    bool IsTechnician { get; }
}
