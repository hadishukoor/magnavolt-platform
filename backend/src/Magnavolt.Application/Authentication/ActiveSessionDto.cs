namespace Magnavolt.Application.Authentication;

public record ActiveSessionDto(
    long Id,
    long UserId,
    string Username,
    string? StaffName,
    string Role,
    string SessionId,
    DateTime CreatedAt,
    string? CreatedByIp,
    DateTime LastActiveAt,
    DateTime ExpiresAt,
    bool IsCurrent
);
