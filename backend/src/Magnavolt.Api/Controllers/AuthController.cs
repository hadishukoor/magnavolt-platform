using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Authentication;
using Magnavolt.Application.Common.Interfaces;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthenticationService _authService;

    public AuthController(IAuthenticationService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken cancellationToken)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var result = await _authService.LoginAsync(request, ipAddress, cancellationToken);

        if (result.IsFailure)
        {
            return Unauthorized(new { message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenRequest request, CancellationToken cancellationToken)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var result = await _authService.RefreshTokenAsync(request, ipAddress, cancellationToken);

        if (result.IsFailure)
        {
            return Unauthorized(new { message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPost("logout")]
    [AllowAnonymous]
    public async Task<IActionResult> Logout([FromBody] RevokeTokenRequest? request, CancellationToken cancellationToken)
    {
        var token = request?.RefreshToken;
        if (!string.IsNullOrWhiteSpace(token))
        {
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            await _authService.RevokeTokenAsync(token, ipAddress, cancellationToken);
        }

        return Ok(new { message = "Logged out successfully." });
    }

    [HttpGet("me")]
    [Authorize]
    public IActionResult GetCurrentUser()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        var username = User.FindFirstValue("name") ?? User.FindFirstValue(ClaimTypes.Name);
        var email = User.FindFirstValue(ClaimTypes.Email);
        var role = User.FindFirstValue(ClaimTypes.Role);
        var staffIdStr = User.FindFirstValue("staffId") ?? User.FindFirstValue("staffMemberId");
        long? staffMemberId = long.TryParse(staffIdStr, out var sId) ? sId : null;

        if (!long.TryParse(userIdStr, out var userId))
        {
            return Unauthorized(new { message = "Invalid user identity claims." });
        }

        var userDto = new UserDto(userId, username ?? string.Empty, email ?? string.Empty, role ?? string.Empty, staffMemberId);
        return Ok(userDto);
    }

    [HttpGet("admin/sessions")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> GetActiveSessions(CancellationToken cancellationToken)
    {
        var result = await _authService.GetActiveSessionsAsync(cancellationToken);
        return Ok(result.Value);
    }

    [HttpPost("admin/sessions/{sessionId}/revoke")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> RevokeSession(string sessionId, CancellationToken cancellationToken)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var result = await _authService.RevokeSessionAsync(sessionId, ipAddress, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(new { message = $"Session '{sessionId}' revoked successfully." });
    }

    [HttpPost("admin/users/{userId:long}/revoke-sessions")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> RevokeUserSessions(long userId, CancellationToken cancellationToken)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var result = await _authService.RevokeUserSessionsAsync(userId, ipAddress, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(new { message = $"All active sessions for user ID {userId} have been revoked." });
    }
}
