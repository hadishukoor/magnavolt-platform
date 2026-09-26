using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Magnavolt.Application.Authentication;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Core.Entities;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Authentication;

public class AuthenticationService : IAuthenticationService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenGenerator _jwtTokenGenerator;
    private readonly IConfiguration _configuration;
    private readonly ICurrentUserService _currentUserService;

    public AuthenticationService(
        MagnavoltDbContext dbContext,
        IPasswordHasher passwordHasher,
        IJwtTokenGenerator jwtTokenGenerator,
        IConfiguration configuration,
        ICurrentUserService currentUserService)
    {
        _dbContext = dbContext;
        _passwordHasher = passwordHasher;
        _jwtTokenGenerator = jwtTokenGenerator;
        _configuration = configuration;
        _currentUserService = currentUserService;
    }

    public async Task<Result<AuthResponse>> LoginAsync(LoginRequest request, string? ipAddress = null, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
        {
            return Result.Failure<AuthResponse>(new Error("Auth.InvalidCredentials", "Invalid username or password."));
        }

        var identifier = request.Username.Trim();
        var user = await _dbContext.Users
            .FirstOrDefaultAsync(u => (u.Username == identifier || u.Email == identifier) && u.IsActive, cancellationToken);

        if (user is null)
        {
            return Result.Failure<AuthResponse>(new Error("Auth.InvalidCredentials", "Invalid username or password."));
        }

        var isPasswordValid = _passwordHasher.VerifyPassword(request.Password, user.PasswordHash);
        if (!isPasswordValid)
        {
            return Result.Failure<AuthResponse>(new Error("Auth.InvalidCredentials", "Invalid username or password."));
        }

        // Server-Side Role Enforcement (if portal requires specific role)
        if (!string.IsNullOrWhiteSpace(request.RequiredRole))
        {
            if (!string.Equals(user.Role, request.RequiredRole.Trim(), StringComparison.OrdinalIgnoreCase))
            {
                var roleName = string.Equals(request.RequiredRole, "Admin", StringComparison.OrdinalIgnoreCase) 
                    ? "System Administrators" 
                    : "Field Technicians";
                return Result.Failure<AuthResponse>(new Error("Auth.RoleMismatch", $"Access restricted. This login portal is restricted to {roleName}."));
            }
        }

        // For Technician role: Must be linked to an active StaffMember
        if (string.Equals(user.Role, "Technician", StringComparison.OrdinalIgnoreCase))
        {
            if (!user.StaffMemberId.HasValue)
            {
                return Result.Failure<AuthResponse>(new Error("Auth.StaffNotLinked", "Technician user account is not linked to a staff record."));
            }

            var staffMember = await _dbContext.StaffMembers
                .AsNoTracking()
                .FirstOrDefaultAsync(s => s.Id == user.StaffMemberId.Value, cancellationToken);

            if (staffMember == null || !staffMember.IsActive)
            {
                return Result.Failure<AuthResponse>(new Error("Auth.StaffInactive", "Your technician account is inactive or linked to an inactive staff record."));
            }
        }

        // Hardened Session Architecture: 7-day expiry with token rotation
        var expiryDays = _configuration.GetValue<int>("JwtSettings:RefreshTokenExpiryDays", 7);
        if (expiryDays <= 0) expiryDays = 7;
        var refreshTokenExpiresAt = DateTime.UtcNow.AddDays(expiryDays);
        var refreshTokenString = GenerateSecureTokenString();
        var sessionId = !string.IsNullOrWhiteSpace(request.SessionId) 
            ? request.SessionId.Trim() 
            : $"session-{user.Username}-{Guid.NewGuid():N}";

        // If the client is providing an existing SessionId (same browser/tab re-authenticating), revoke any previous active tokens for this SessionId
        if (!string.IsNullOrWhiteSpace(request.SessionId))
        {
            var previousTokens = await _dbContext.RefreshTokens
                .Where(r => r.SessionId == sessionId && r.RevokedAt == null)
                .ToListAsync(cancellationToken);
            foreach (var prev in previousTokens)
            {
                prev.RevokedAt = DateTime.UtcNow;
                prev.RevokedByIp = ipAddress;
            }
        }

        var (token, expiresAt) = _jwtTokenGenerator.GenerateToken(user, sessionId);

        var refreshTokenEntity = new RefreshToken
        {
            UserId = user.Id,
            Token = refreshTokenString,
            SessionId = sessionId,
            ExpiresAt = refreshTokenExpiresAt,
            CreatedAt = DateTime.UtcNow,
            CreatedByIp = ipAddress
        };

        _dbContext.RefreshTokens.Add(refreshTokenEntity);

        // Record Audit Log for Successful Authentication
        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "User",
            EntityId = user.Id,
            Action = $"User '{user.Username}' ({user.Role}) successfully signed in from IP '{ipAddress ?? "unknown"}'. Session '{sessionId}' established.",
            PerformedByUserId = user.Id,
            CreatedAt = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);

        var response = new AuthResponse(
            Token: token,
            Username: user.Username,
            Email: user.Email,
            Role: user.Role,
            StaffMemberId: user.StaffMemberId,
            ExpiresAt: expiresAt,
            RefreshToken: refreshTokenString,
            RefreshTokenExpiresAt: refreshTokenExpiresAt,
            SessionId: sessionId,
            UserId: user.Id
        );

        return Result.Success(response);
    }

    public async Task<Result<AuthResponse>> RefreshTokenAsync(RefreshTokenRequest request, string? ipAddress = null, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.RefreshToken))
        {
            return Result.Failure<AuthResponse>(new Error("Auth.InvalidRefreshToken", "Refresh token is required."));
        }

        var incomingToken = request.RefreshToken.Trim();
        var storedToken = await _dbContext.RefreshTokens
            .Include(r => r.User)
                .ThenInclude(u => u.StaffMember)
            .FirstOrDefaultAsync(r => r.Token == incomingToken, cancellationToken);

        if (storedToken == null)
        {
            return Result.Failure<AuthResponse>(new Error("Auth.InvalidRefreshToken", "Invalid or unknown refresh token."));
        }

        if (storedToken.IsRevoked)
        {
            return Result.Failure<AuthResponse>(new Error("Auth.TokenRevoked", "Your authentication session has been revoked. Please sign in again."));
        }

        if (storedToken.IsExpired)
        {
            return Result.Failure<AuthResponse>(new Error("Auth.TokenExpired", "Your authentication session has expired. Please sign in again."));
        }

        var user = storedToken.User;
        if (user == null || !user.IsActive)
        {
            storedToken.RevokedAt = DateTime.UtcNow;
            storedToken.RevokedByIp = ipAddress;
            await _dbContext.SaveChangesAsync(cancellationToken);
            return Result.Failure<AuthResponse>(new Error("Auth.AccountInactive", "Your account has been deactivated. Please contact an administrator."));
        }

        // For Technician role: Must be linked to an active StaffMember
        if (string.Equals(user.Role, "Technician", StringComparison.OrdinalIgnoreCase))
        {
            if (user.StaffMember == null || !user.StaffMember.IsActive)
            {
                storedToken.RevokedAt = DateTime.UtcNow;
                storedToken.RevokedByIp = ipAddress;
                await _dbContext.SaveChangesAsync(cancellationToken);
                return Result.Failure<AuthResponse>(new Error("Auth.StaffInactive", "Your technician account is inactive or linked to an inactive staff record."));
            }
        }

        // Rotate Refresh Token with configured expiry (7 days)
        var expiryDays = _configuration.GetValue<int>("JwtSettings:RefreshTokenExpiryDays", 7);
        if (expiryDays <= 0) expiryDays = 7;
        var newRefreshTokenExpiresAt = DateTime.UtcNow.AddDays(expiryDays);
        var newRefreshTokenString = GenerateSecureTokenString();
        var sessionId = storedToken.SessionId ?? (!string.IsNullOrWhiteSpace(request.SessionId) ? request.SessionId.Trim() : $"session-{user.Username}-{Guid.NewGuid():N}");

        // Generate new short-lived JWT Access Token with sessionId claim
        var (newToken, newExpiresAt) = _jwtTokenGenerator.GenerateToken(user, sessionId);

        storedToken.RevokedAt = DateTime.UtcNow;
        storedToken.RevokedByIp = ipAddress;
        storedToken.ReplacedByToken = newRefreshTokenString;

        var newRefreshTokenEntity = new RefreshToken
        {
            UserId = user.Id,
            Token = newRefreshTokenString,
            SessionId = sessionId,
            ExpiresAt = newRefreshTokenExpiresAt,
            CreatedAt = DateTime.UtcNow,
            CreatedByIp = ipAddress
        };

        _dbContext.RefreshTokens.Add(newRefreshTokenEntity);
        await _dbContext.SaveChangesAsync(cancellationToken);

        var response = new AuthResponse(
            Token: newToken,
            Username: user.Username,
            Email: user.Email,
            Role: user.Role,
            StaffMemberId: user.StaffMemberId,
            ExpiresAt: newExpiresAt,
            RefreshToken: newRefreshTokenString,
            RefreshTokenExpiresAt: newRefreshTokenExpiresAt,
            SessionId: sessionId,
            UserId: user.Id
        );

        return Result.Success(response);
    }

    public async Task<Result> RevokeTokenAsync(string refreshToken, string? ipAddress = null, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            return Result.Success();
        }

        var token = await _dbContext.RefreshTokens
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Token == refreshToken.Trim() && r.RevokedAt == null, cancellationToken);

        if (token != null)
        {
            var now = DateTime.UtcNow;
            token.RevokedAt = now;
            token.RevokedByIp = ipAddress;

            // Also revoke any sibling unrevoked tokens belonging to this same session
            if (!string.IsNullOrWhiteSpace(token.SessionId))
            {
                var siblingTokens = await _dbContext.RefreshTokens
                    .Where(r => r.SessionId == token.SessionId && r.RevokedAt == null && r.Id != token.Id)
                    .ToListAsync(cancellationToken);

                foreach (var sibling in siblingTokens)
                {
                    sibling.RevokedAt = now;
                    sibling.RevokedByIp = ipAddress;
                }
            }

            _dbContext.AuditLogs.Add(new AuditLog
            {
                EntityName = "User",
                EntityId = token.UserId,
                Action = $"User '{token.User?.Username ?? "unknown"}' signed out. Session '{token.SessionId ?? "unknown"}' revoked.",
                PerformedByUserId = token.UserId,
                CreatedAt = now
            });

            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        return Result.Success();
    }

    public async Task<Result<IReadOnlyList<ActiveSessionDto>>> GetActiveSessionsAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;

        // Get all active refresh tokens (not revoked and unexpired) for active users
        var activeTokens = await _dbContext.RefreshTokens
            .AsNoTracking()
            .Include(r => r.User)
                .ThenInclude(u => u.StaffMember)
            .Where(r => r.RevokedAt == null && r.ExpiresAt > now && r.User.IsActive)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(cancellationToken);

        // Group by SessionId to get one distinct active record per session
        // Use earliest CreatedAt for session establishment, and latest token for metadata & expiry
        var grouped = activeTokens
            .GroupBy(r => !string.IsNullOrWhiteSpace(r.SessionId) ? r.SessionId : r.Token)
            .Select(g =>
            {
                var latest = g.First();
                var establishedAt = g.Min(x => x.CreatedAt);
                var maxExpiresAt = g.Max(x => x.ExpiresAt);
                return (Latest: latest, EstablishedAt: establishedAt, ExpiresAt: maxExpiresAt);
            })
            .ToList();

        var currentUserId = _currentUserService.UserId;
        var currentSessionId = _currentUserService.SessionId;

        var dtos = grouped.Select(item =>
        {
            var r = item.Latest;
            var isCurrent = !string.IsNullOrWhiteSpace(currentSessionId)
                ? string.Equals(r.SessionId, currentSessionId, StringComparison.OrdinalIgnoreCase)
                : (currentUserId.HasValue && r.UserId == currentUserId.Value && grouped.Count(x => x.Latest.UserId == currentUserId.Value) == 1);

            return new ActiveSessionDto(
                Id: r.Id,
                UserId: r.UserId,
                Username: r.User.Username,
                StaffName: r.User.StaffMember?.StaffName,
                Role: r.User.Role,
                SessionId: r.SessionId ?? $"session-{r.Id}",
                CreatedAt: item.EstablishedAt,
                CreatedByIp: r.CreatedByIp,
                LastActiveAt: r.CreatedAt,
                ExpiresAt: item.ExpiresAt,
                IsCurrent: isCurrent
            );
        }).ToList();

        return Result.Success<IReadOnlyList<ActiveSessionDto>>(dtos);
    }

    public async Task<Result> RevokeSessionAsync(string sessionId, string? ipAddress = null, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return Result.Failure(new Error("Auth.InvalidSession", "Session ID is required for revocation."));
        }

        var normalizedSessionId = sessionId.Trim();
        var activeTokens = await _dbContext.RefreshTokens
            .Include(r => r.User)
            .Where(r => r.SessionId == normalizedSessionId && r.RevokedAt == null)
            .ToListAsync(cancellationToken);

        if (activeTokens.Count == 0)
        {
            return Result.Failure(new Error("Auth.SessionNotFound", "Active session not found or already revoked."));
        }

        var adminUser = _currentUserService.Username ?? "Administrator";
        var adminUserId = _currentUserService.UserId;

        foreach (var t in activeTokens)
        {
            t.RevokedAt = DateTime.UtcNow;
            t.RevokedByIp = ipAddress;
        }

        var targetUser = activeTokens.First().User;
        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "User",
            EntityId = targetUser.Id,
            Action = $"Admin '{adminUser}' remotely revoked active session '{normalizedSessionId}' for user '{targetUser.Username}' ({targetUser.Role}).",
            PerformedByUserId = adminUserId,
            CreatedAt = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }

    public async Task<Result> RevokeUserSessionsAsync(long userId, string? ipAddress = null, CancellationToken cancellationToken = default)
    {
        var targetUser = await _dbContext.Users
            .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);

        if (targetUser == null)
        {
            return Result.Failure(new Error("Auth.UserNotFound", "User not found."));
        }

        var activeTokens = await _dbContext.RefreshTokens
            .Where(r => r.UserId == userId && r.RevokedAt == null)
            .ToListAsync(cancellationToken);

        var adminUser = _currentUserService.Username ?? "Administrator";
        var adminUserId = _currentUserService.UserId;

        foreach (var t in activeTokens)
        {
            t.RevokedAt = DateTime.UtcNow;
            t.RevokedByIp = ipAddress;
        }

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "User",
            EntityId = targetUser.Id,
            Action = $"Admin '{adminUser}' remotely revoked ALL ({activeTokens.Count}) active sessions for user '{targetUser.Username}' ({targetUser.Role}).",
            PerformedByUserId = adminUserId,
            CreatedAt = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }

    private static string GenerateSecureTokenString()
    {
        var randomBytes = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomBytes);
        return "mrt_" + Convert.ToBase64String(randomBytes)
            .Replace("+", "-")
            .Replace("/", "_")
            .TrimEnd('=');
    }
}
