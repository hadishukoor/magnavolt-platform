using System.Text.Json;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using WebPush;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Notifications;
using Magnavolt.Core.Entities;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class NotificationService : INotificationService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly IServiceProvider _serviceProvider;
    private readonly IConfiguration _configuration;

    public NotificationService(
        MagnavoltDbContext dbContext,
        IServiceProvider serviceProvider,
        IConfiguration configuration)
    {
        _dbContext = dbContext;
        _serviceProvider = serviceProvider;
        _configuration = configuration;
    }

    public string GetVapidPublicKey()
    {
        return _configuration["VapidSettings:PublicKey"] 
            ?? "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-Skv69yViEuiBIa-Ib9-Skv69yViEuiBIa-Ib9-Skv69yViEuiBIa-Ib9-S";
    }

    public async Task<Result<NotificationSummaryDto>> GetAdminNotificationsAsync(long userId, CancellationToken cancellationToken = default)
    {
        var notifications = await _dbContext.Notifications
            .AsNoTracking()
            .Where(n => n.RecipientUserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .Take(50)
            .ToListAsync(cancellationToken);

        var unreadCount = await _dbContext.Notifications
            .AsNoTracking()
            .CountAsync(n => n.RecipientUserId == userId && !n.IsRead, cancellationToken);

        var dtos = notifications.Select(MapToDto).ToList();

        return Result.Success(new NotificationSummaryDto(dtos, unreadCount));
    }

    public async Task<Result<int>> GetUnreadCountAsync(long userId, CancellationToken cancellationToken = default)
    {
        var count = await _dbContext.Notifications
            .AsNoTracking()
            .CountAsync(n => n.RecipientUserId == userId && !n.IsRead, cancellationToken);

        return Result.Success(count);
    }

    public async Task<Result<bool>> MarkAsReadAsync(long userId, long notificationId, CancellationToken cancellationToken = default)
    {
        var notification = await _dbContext.Notifications
            .FirstOrDefaultAsync(n => n.Id == notificationId && n.RecipientUserId == userId, cancellationToken);

        if (notification == null)
        {
            return Result.Failure<bool>(new Error("Notification.NotFound", "Notification not found or access denied."));
        }

        if (!notification.IsRead)
        {
            notification.IsRead = true;
            notification.ReadAt = DateTime.UtcNow;
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        return Result.Success(true);
    }

    public async Task<Result<bool>> MarkAllAsReadAsync(long userId, CancellationToken cancellationToken = default)
    {
        var unreadNotifications = await _dbContext.Notifications
            .Where(n => n.RecipientUserId == userId && !n.IsRead)
            .ToListAsync(cancellationToken);

        if (unreadNotifications.Any())
        {
            var now = DateTime.UtcNow;
            foreach (var n in unreadNotifications)
            {
                n.IsRead = true;
                n.ReadAt = now;
            }
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        return Result.Success(true);
    }

    public async Task<Result<bool>> SavePushSubscriptionAsync(long userId, PushSubscriptionDto dto, string? userAgent, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(dto.Endpoint) || string.IsNullOrWhiteSpace(dto.P256dh) || string.IsNullOrWhiteSpace(dto.Auth))
        {
            return Result.Failure<bool>(new Error("PushSubscription.Invalid", "Subscription endpoint, p256dh, and auth are required."));
        }

        var existing = await _dbContext.PushSubscriptions
            .FirstOrDefaultAsync(p => p.UserId == userId && p.Endpoint == dto.Endpoint, cancellationToken);

        if (existing != null)
        {
            existing.P256dh = dto.P256dh;
            existing.Auth = dto.Auth;
            existing.UserAgent = userAgent;
            existing.UpdatedAt = DateTime.UtcNow;
        }
        else
        {
            var newSub = new PushSubscriptionEntity
            {
                UserId = userId,
                Endpoint = dto.Endpoint,
                P256dh = dto.P256dh,
                Auth = dto.Auth,
                UserAgent = userAgent,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            _dbContext.PushSubscriptions.Add(newSub);
        }

        await _dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success(true);
    }

    public async Task<Result<bool>> RemovePushSubscriptionAsync(long userId, string endpoint, CancellationToken cancellationToken = default)
    {
        var existing = await _dbContext.PushSubscriptions
            .FirstOrDefaultAsync(p => p.UserId == userId && p.Endpoint == endpoint, cancellationToken);

        if (existing != null)
        {
            _dbContext.PushSubscriptions.Remove(existing);
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        return Result.Success(true);
    }

    public async Task CreateNotificationForAdminsAsync(string type, string title, string message, string referenceType, long referenceId, CancellationToken cancellationToken = default)
    {
        try
        {
            // Idempotency check: Prevent duplicate notification creation for the same business reference
            var existingCount = await _dbContext.Notifications
                .AsNoTracking()
                .CountAsync(n => n.ReferenceType == referenceType && n.ReferenceId == referenceId, cancellationToken);

            if (existingCount > 0)
            {
                return;
            }

            // Find all active Admin users
            var adminUserIds = await _dbContext.Users
                .AsNoTracking()
                .Where(u => u.IsActive && u.Role == "Admin")
                .Select(u => u.Id)
                .ToListAsync(cancellationToken);

            if (!adminUserIds.Any())
            {
                adminUserIds = new List<long> { 1 }; // Default fallback to primary admin
            }

            var newNotifications = new List<Notification>();
            foreach (var adminId in adminUserIds)
            {
                var notif = new Notification
                {
                    RecipientUserId = adminId,
                    Type = type,
                    Title = title,
                    Message = message,
                    ReferenceType = referenceType,
                    ReferenceId = referenceId,
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                };
                newNotifications.Add(notif);
            }

            _dbContext.Notifications.AddRange(newNotifications);
            await _dbContext.SaveChangesAsync(cancellationToken);

            var navUrl = referenceType == "SparePartsOrder"
                ? $"/admin/parts-orders/{referenceId}"
                : $"/admin/servicerequests/{referenceId}";

            // 1. Broadcast SignalR notification to active admins dynamically via reflection
            try
            {
                var hubType = Type.GetType("Magnavolt.Api.Hubs.NotificationHub, Magnavolt.Api");
                if (hubType != null)
                {
                    var genericHubContextType = typeof(IHubContext<>).MakeGenericType(hubType);
                    var hubContext = _serviceProvider.GetService(genericHubContextType);
                    if (hubContext != null)
                    {
                        var clientsProp = genericHubContextType.GetProperty("Clients");
                        var clients = clientsProp?.GetValue(hubContext);
                        if (clients != null)
                        {
                            var groupMethod = clients.GetType().GetMethod("Group", new[] { typeof(string) });
                            if (groupMethod != null)
                            {
                                foreach (var n in newNotifications)
                                {
                                    var dto = MapToDto(n);
                                    var unread = await _dbContext.Notifications
                                        .AsNoTracking()
                                        .CountAsync(x => x.RecipientUserId == n.RecipientUserId && !x.IsRead, cancellationToken);

                                    var userGroupProxy = groupMethod.Invoke(clients, new object[] { $"User_{n.RecipientUserId}" });
                                    if (userGroupProxy != null)
                                    {
                                        var sendAsyncMethod = typeof(HubClientsExtensions).GetMethod("SendAsync", new[] { typeof(IClientProxy), typeof(string), typeof(object), typeof(CancellationToken) });
                                        if (sendAsyncMethod != null)
                                        {
                                            await (Task)sendAsyncMethod.Invoke(null, new object[] { userGroupProxy, "ReceiveNotification", dto, cancellationToken })!;
                                            await (Task)sendAsyncMethod.Invoke(null, new object[] { userGroupProxy, "ReceiveUnreadCount", unread, cancellationToken })!;
                                        }
                                    }
                                }

                                var adminsGroupProxy = groupMethod.Invoke(clients, new object[] { "Admins" });
                                if (adminsGroupProxy != null)
                                {
                                    var sendAsyncMethod = typeof(HubClientsExtensions).GetMethod("SendAsync", new[] { typeof(IClientProxy), typeof(string), typeof(object), typeof(CancellationToken) });
                                    if (sendAsyncMethod != null)
                                    {
                                        await (Task)sendAsyncMethod.Invoke(null, new object[] { adminsGroupProxy, "NotificationsUpdated", null!, cancellationToken })!;
                                    }
                                }
                            }
                        }
                    }
                }
            }
            catch
            {
                // SignalR hub notification failure must never crash core transaction
            }

            // 2. Dispatch Real Device Web Push Notifications (Non-blocking)
            await DispatchWebPushNotificationsAsync(adminUserIds, type, title, message, navUrl, referenceId, cancellationToken);
        }
        catch
        {
            // Business transaction isolation: notification failure must never rollback ServiceRequest or SparePartsOrder creation
        }
    }

    private async Task DispatchWebPushNotificationsAsync(
        List<long> adminUserIds,
        string type,
        string title,
        string message,
        string navUrl,
        long referenceId,
        CancellationToken cancellationToken)
    {
        try
        {
            var subject = _configuration["VapidSettings:Subject"] ?? "mailto:admin@magnavolt.ae";
            var publicKey = GetVapidPublicKey();
            var privateKey = _configuration["VapidSettings:PrivateKey"] ?? "k3_Skv69yViEuiBIa-Ib9-Skv69yViEuiBIa-Ib9-S";

            var subscriptions = await _dbContext.PushSubscriptions
                .Where(p => adminUserIds.Contains(p.UserId))
                .ToListAsync(cancellationToken);

            if (!subscriptions.Any()) return;

            var vapidDetails = new VapidDetails(subject, publicKey, privateKey);
            var webPushClient = new WebPushClient();

            var payloadObj = new
            {
                type = type,
                title = "MAGNAVOLT",
                body = $"{title}\n{message}",
                referenceId = referenceId,
                url = navUrl
            };
            var payloadJson = JsonSerializer.Serialize(payloadObj);

            var staleSubscriptions = new List<PushSubscriptionEntity>();

            foreach (var sub in subscriptions)
            {
                try
                {
                    var pushSub = new PushSubscription(sub.Endpoint, sub.P256dh, sub.Auth);
                    await webPushClient.SendNotificationAsync(pushSub, payloadJson, vapidDetails, cancellationToken);
                }
                catch (WebPushException ex)
                {
                    // Clean up permanently invalid or expired push subscriptions (404 Not Found / 410 Gone)
                    if (ex.StatusCode == System.Net.HttpStatusCode.NotFound || ex.StatusCode == System.Net.HttpStatusCode.Gone)
                    {
                        staleSubscriptions.Add(sub);
                    }
                }
                catch
                {
                    // Non-blocking for individual endpoint errors
                }
            }

            if (staleSubscriptions.Any())
            {
                _dbContext.PushSubscriptions.RemoveRange(staleSubscriptions);
                await _dbContext.SaveChangesAsync(cancellationToken);
            }
        }
        catch
        {
            // Non-blocking Web Push failure isolation
        }
    }

    private static NotificationDto MapToDto(Notification n)
    {
        var navUrl = n.ReferenceType == "SparePartsOrder"
            ? $"/admin/parts-orders/{n.ReferenceId}"
            : $"/admin/servicerequests/{n.ReferenceId}";

        var createdAtUtc = n.CreatedAt.Kind == DateTimeKind.Utc
            ? n.CreatedAt
            : DateTime.SpecifyKind(n.CreatedAt, DateTimeKind.Utc);

        var readAtUtc = n.ReadAt.HasValue
            ? (n.ReadAt.Value.Kind == DateTimeKind.Utc ? n.ReadAt.Value : DateTime.SpecifyKind(n.ReadAt.Value, DateTimeKind.Utc))
            : (DateTime?)null;

        return new NotificationDto(
            n.Id,
            n.RecipientUserId,
            n.Type,
            n.Title,
            n.Message,
            n.ReferenceType,
            n.ReferenceId,
            n.IsRead,
            createdAtUtc,
            readAtUtc,
            navUrl
        );
    }
}
