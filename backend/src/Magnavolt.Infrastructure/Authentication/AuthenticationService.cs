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

    public AuthenticationService(
        MagnavoltDbContext dbContext,
        IPasswordHasher passwordHasher,
        IJwtTokenGenerator jwtTokenGenerator,
        IConfiguration configuration)
    {
        _dbContext = dbContext;
        _passwordHasher = passwordHasher;
        _jwtTokenGenerator = jwtTokenGenerator;
        _configuration = configuration;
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

        var (token, expiresAt) = _jwtTokenGenerator.GenerateToken(user);

        // Generate long-lived Refresh Token
        var refreshTokenExpiryDays = double.TryParse(_configuration["JwtSettings:RefreshTokenExpiryDays"], out var days) ? days : 14;
        var refreshTokenExpiresAt = DateTime.UtcNow.AddDays(refreshTokenExpiryDays);
        var refreshTokenString = GenerateSecureTokenString();
        var sessionId = !string.IsNullOrWhiteSpace(request.SessionId) 
            ? request.SessionId.Trim() 
            : $"session-{user.Username}-{Guid.NewGuid():N}";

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
            SessionId: sessionId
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
            return Result.Failure<AuthResponse>(new Error("Auth.TokenRevoked", "The authentication session has been revoked. Please sign in again."));
        }

        if (storedToken.IsExpired)
        {
            return Result.Failure<AuthResponse>(new Error("Auth.TokenExpired", "The authentication session has expired. Please sign in again."));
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

        // Generate new JWT Access Token
        var (newToken, newExpiresAt) = _jwtTokenGenerator.GenerateToken(user);

        // Rotate Refresh Token
        var refreshTokenExpiryDays = double.TryParse(_configuration["JwtSettings:RefreshTokenExpiryDays"], out var days) ? days : 14;
        var newRefreshTokenExpiresAt = DateTime.UtcNow.AddDays(refreshTokenExpiryDays);
        var newRefreshTokenString = GenerateSecureTokenString();
        var sessionId = storedToken.SessionId ?? (!string.IsNullOrWhiteSpace(request.SessionId) ? request.SessionId.Trim() : $"session-{user.Username}-{Guid.NewGuid():N}");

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
            SessionId: sessionId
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
            .FirstOrDefaultAsync(r => r.Token == refreshToken.Trim() && r.RevokedAt == null, cancellationToken);

        if (token != null)
        {
            token.RevokedAt = DateTime.UtcNow;
            token.RevokedByIp = ipAddress;
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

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
