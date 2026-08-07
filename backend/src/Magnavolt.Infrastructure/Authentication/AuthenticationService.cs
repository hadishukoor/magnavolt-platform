using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Authentication;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Authentication;

public class AuthenticationService : IAuthenticationService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenGenerator _jwtTokenGenerator;

    public AuthenticationService(
        MagnavoltDbContext dbContext,
        IPasswordHasher passwordHasher,
        IJwtTokenGenerator jwtTokenGenerator)
    {
        _dbContext = dbContext;
        _passwordHasher = passwordHasher;
        _jwtTokenGenerator = jwtTokenGenerator;
    }

    public async Task<Result<AuthResponse>> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
        {
            return Result.Failure<AuthResponse>(new Error("Auth.InvalidCredentials", "Invalid username or password."));
        }

        var user = await _dbContext.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Username == request.Username && u.IsActive, cancellationToken);

        if (user is null)
        {
            return Result.Failure<AuthResponse>(new Error("Auth.InvalidCredentials", "Invalid username or password."));
        }

        var isPasswordValid = _passwordHasher.VerifyPassword(request.Password, user.PasswordHash);
        if (!isPasswordValid)
        {
            return Result.Failure<AuthResponse>(new Error("Auth.InvalidCredentials", "Invalid username or password."));
        }

        var (token, expiresAt) = _jwtTokenGenerator.GenerateToken(user);

        var response = new AuthResponse(
            Token: token,
            Username: user.Username,
            Email: user.Email,
            Role: user.Role,
            ExpiresAt: expiresAt
        );

        return Result.Success(response);
    }
}
