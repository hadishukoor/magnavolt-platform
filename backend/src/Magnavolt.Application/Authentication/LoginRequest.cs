namespace Magnavolt.Application.Authentication;

public record LoginRequest(string Username, string Password, string? SessionId = null, string? RequiredRole = null);
