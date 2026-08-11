using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Notifications;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _notificationService;

    public NotificationsController(INotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    private long GetAuthenticatedUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("sub")?.Value;
        if (long.TryParse(claim, out var userId))
        {
            return userId;
        }
        return 1; // Default fallback to admin user ID 1
    }

    [HttpGet]
    public async Task<IActionResult> GetNotifications(CancellationToken cancellationToken)
    {
        var userId = GetAuthenticatedUserId();
        var result = await _notificationService.GetAdminNotificationsAsync(userId, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount(CancellationToken cancellationToken)
    {
        var userId = GetAuthenticatedUserId();
        var result = await _notificationService.GetUnreadCountAsync(userId, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(new { unreadCount = result.Value });
    }

    [HttpGet("vapid-public-key")]
    public IActionResult GetVapidPublicKey()
    {
        var publicKey = _notificationService.GetVapidPublicKey();
        return Ok(new VapidPublicKeyDto(publicKey));
    }

    [HttpPost("push-subscription")]
    public async Task<IActionResult> SavePushSubscription([FromBody] PushSubscriptionDto request, CancellationToken cancellationToken)
    {
        var userId = GetAuthenticatedUserId();
        var userAgent = Request.Headers["User-Agent"].ToString();
        var result = await _notificationService.SavePushSubscriptionAsync(userId, request, userAgent, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(new { success = true });
    }

    [HttpDelete("push-subscription")]
    public async Task<IActionResult> RemovePushSubscription([FromQuery] string endpoint, CancellationToken cancellationToken)
    {
        var userId = GetAuthenticatedUserId();
        var result = await _notificationService.RemovePushSubscriptionAsync(userId, endpoint, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(new { success = true });
    }

    [HttpPatch("{id:long}/read")]
    public async Task<IActionResult> MarkAsRead(long id, CancellationToken cancellationToken)
    {
        var userId = GetAuthenticatedUserId();
        var result = await _notificationService.MarkAsReadAsync(userId, id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(new { success = true });
    }

    [HttpPatch("read-all")]
    public async Task<IActionResult> MarkAllAsRead(CancellationToken cancellationToken)
    {
        var userId = GetAuthenticatedUserId();
        var result = await _notificationService.MarkAllAsReadAsync(userId, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(new { success = true });
    }
}
