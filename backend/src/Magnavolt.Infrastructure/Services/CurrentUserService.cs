using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Magnavolt.Application.Common.Interfaces;

namespace Magnavolt.Infrastructure.Services;

public class CurrentUserService : ICurrentUserService
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUserService(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public long? UserId
    {
        get
        {
            var user = _httpContextAccessor.HttpContext?.User;
            if (user is null) return null;

            var idClaim = user.FindFirstValue(ClaimTypes.NameIdentifier) 
                       ?? user.FindFirstValue("sub");

            return long.TryParse(idClaim, out var id) ? id : null;
        }
    }

    public string? Username
    {
        get
        {
            var user = _httpContextAccessor.HttpContext?.User;
            return user?.FindFirstValue(ClaimTypes.Name) ?? user?.FindFirstValue("name");
        }
    }

    public string? Email
    {
        get
        {
            var user = _httpContextAccessor.HttpContext?.User;
            return user?.FindFirstValue(ClaimTypes.Email) ?? user?.FindFirstValue("email");
        }
    }

    public string? Role
    {
        get
        {
            var user = _httpContextAccessor.HttpContext?.User;
            return user?.FindFirstValue(ClaimTypes.Role) ?? user?.FindFirstValue("role");
        }
    }

    public long? StaffMemberId
    {
        get
        {
            var user = _httpContextAccessor.HttpContext?.User;
            if (user is null) return null;

            var staffClaim = user.FindFirstValue("staffId") 
                          ?? user.FindFirstValue("staffMemberId");

            return long.TryParse(staffClaim, out var id) ? id : null;
        }
    }

    public string? SessionId
    {
        get
        {
            var user = _httpContextAccessor.HttpContext?.User;
            return user?.FindFirstValue("sessionId");
        }
    }

    public bool IsAuthenticated => _httpContextAccessor.HttpContext?.User.Identity?.IsAuthenticated ?? false;

    public bool IsAdmin => string.Equals(Role, "Admin", StringComparison.OrdinalIgnoreCase);

    public bool IsTechnician => string.Equals(Role, "Technician", StringComparison.OrdinalIgnoreCase);
}
