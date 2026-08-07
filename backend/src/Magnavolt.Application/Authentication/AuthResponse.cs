namespace Magnavolt.Application.Authentication;

public record AuthResponse(
    string Token,
    string Username,
    string Email,
    string Role,
    DateTime ExpiresAt
);
