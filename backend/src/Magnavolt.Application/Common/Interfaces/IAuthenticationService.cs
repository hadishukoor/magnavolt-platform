using Magnavolt.Application.Authentication;
using Magnavolt.Application.Common.Models;

namespace Magnavolt.Application.Common.Interfaces;

public interface IAuthenticationService
{
    Task<Result<AuthResponse>> LoginAsync(LoginRequest request, string? ipAddress = null, CancellationToken cancellationToken = default);
    Task<Result<AuthResponse>> RefreshTokenAsync(RefreshTokenRequest request, string? ipAddress = null, CancellationToken cancellationToken = default);
    Task<Result> RevokeTokenAsync(string refreshToken, string? ipAddress = null, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<ActiveSessionDto>>> GetActiveSessionsAsync(CancellationToken cancellationToken = default);
    Task<Result> RevokeSessionAsync(string sessionId, string? ipAddress = null, CancellationToken cancellationToken = default);
    Task<Result> RevokeUserSessionsAsync(long userId, string? ipAddress = null, CancellationToken cancellationToken = default);
}
