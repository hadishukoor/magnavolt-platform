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
    private readonly ICurrentUserService _currentUserService;

    public NotificationsController(INotificationService notificationService, ICurrentUserService currentUserService)
    {
        _notificationService = notificationService;
        _currentUserService = currentUserService;
    }

    private long? GetAuthenticatedUserId()
    {
        return _currentUserService.UserId;
    }

    [HttpGet]
    public async Task<IActionResult> GetNotifications(CancellationToken cancellationToken)
    {
        var userId = GetAuthenticatedUserId();
        if (!userId.HasValue)
        {
            return Unauthorized(new { error = "Auth.Unauthorized", message = "Authentication required." });
        }

        var result = await _notificationService.GetNotificationsAsync(userId.Value, cancellationToken);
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
        if (!userId.HasValue)
        {
            return Unauthorized(new { error = "Auth.Unauthorized", message = "Authentication required." });
        }

        var result = await _notificationService.GetUnreadCountAsync(userId.Value, cancellationToken);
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
        if (!userId.HasValue)
        {
            return Unauthorized(new { error = "Auth.Unauthorized", message = "Authentication required." });
        }

        var userAgent = Request.Headers["User-Agent"].ToString();
        var result = await _notificationService.SavePushSubscriptionAsync(userId.Value, request, userAgent, cancellationToken);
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
        if (!userId.HasValue)
        {
            return Unauthorized(new { error = "Auth.Unauthorized", message = "Authentication required." });
        }

        var result = await _notificationService.RemovePushSubscriptionAsync(userId.Value, endpoint, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(new { success = true });
    }

    [HttpPatch("{id:long}/read")]
    [HttpPost("{id:long}/read")]
    public async Task<IActionResult> MarkAsRead(long id, CancellationToken cancellationToken)
    {
        var userId = GetAuthenticatedUserId();
        if (!userId.HasValue)
        {
            return Unauthorized(new { error = "Auth.Unauthorized", message = "Authentication required." });
        }

        var result = await _notificationService.MarkAsReadAsync(userId.Value, id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(new { success = true });
    }

    [HttpPatch("read-all")]
    [HttpPost("read-all")]
    public async Task<IActionResult> MarkAllAsRead(CancellationToken cancellationToken)
    {
        var userId = GetAuthenticatedUserId();
        if (!userId.HasValue)
        {
            return Unauthorized(new { error = "Auth.Unauthorized", message = "Authentication required." });
        }

        var result = await _notificationService.MarkAllAsReadAsync(userId.Value, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(new { success = true });
    }
}
