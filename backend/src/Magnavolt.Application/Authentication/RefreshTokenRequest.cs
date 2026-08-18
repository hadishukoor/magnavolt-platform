namespace Magnavolt.Application.Authentication;

public record RefreshTokenRequest(
    string? Token,
    string RefreshToken,
    string? SessionId = null
);
