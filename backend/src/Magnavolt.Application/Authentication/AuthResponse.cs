using System;

namespace Magnavolt.Application.Authentication;

public record AuthResponse(
    string Token,
    string Username,
    string Email,
    string Role,
    long? StaffMemberId,
    DateTime ExpiresAt,
    string? RefreshToken = null,
    DateTime? RefreshTokenExpiresAt = null,
    string? SessionId = null,
    long UserId = 0
);
