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
        return _configuration["VAPID_PUBLIC_KEY"]
            ?? _configuration["VapidSettings:PublicKey"]
            ?? "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-Skv69yViEuiBIa-Ib9-Skv69yViEuiBIa-Ib9-Skv69yViEuiBIa-Ib9-S";
    }

    public async Task<Result<NotificationSummaryDto>> GetNotificationsAsync(long userId, CancellationToken cancellationToken = default)
    {
        var notifications = await _dbContext.Notifications
            .AsNoTracking()
            .Include(n => n.RecipientUser)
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

    public Task<Result<NotificationSummaryDto>> GetAdminNotificationsAsync(long userId, CancellationToken cancellationToken = default)
    {
        return GetNotificationsAsync(userId, cancellationToken);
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

    public async Task CreateNotificationForUserAsync(
        long userId,
        string type,
        string title,
        string message,
        string referenceType,
        long referenceId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            // Idempotency check: Prevent duplicate unread notifications for the same user and business event
            var exists = await _dbContext.Notifications
                .AnyAsync(n => n.RecipientUserId == userId 
                            && n.Type == type 
                            && n.ReferenceType == referenceType 
                            && n.ReferenceId == referenceId 
                            && !n.IsRead, cancellationToken);

            if (exists) return;

            var user = await _dbContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);
            if (user == null || !user.IsActive) return;

            var notif = new Notification
            {
                RecipientUserId = userId,
                Type = type,
                Title = title,
                Message = message,
                ReferenceType = referenceType,
                ReferenceId = referenceId,
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            };

            _dbContext.Notifications.Add(notif);
            await _dbContext.SaveChangesAsync(cancellationToken);

            var navUrl = user.Role == "Technician"
                ? $"/tech/jobs/{referenceId}"
                : (referenceType == "SparePartsOrder" ? $"/admin/parts-orders/{referenceId}" : $"/admin/servicerequests/{referenceId}");

            // SignalR broadcast
            await BroadcastSignalRNotificationAsync(notif, user.Role, cancellationToken);

            // Web Push
            await DispatchWebPushNotificationsAsync(new List<long> { userId }, type, title, message, navUrl, referenceId, cancellationToken);
        }
        catch
        {
            // Non-blocking isolation
        }
    }

    public async Task CreateNotificationForAdminsAsync(
        string type,
        string title,
        string message,
        string referenceType,
        long referenceId,
        CancellationToken cancellationToken = default)
    {
        try
        {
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
                var exists = await _dbContext.Notifications
                    .AnyAsync(n => n.RecipientUserId == adminId 
                                && n.Type == type 
                                && n.ReferenceType == referenceType 
                                && n.ReferenceId == referenceId 
                                && !n.IsRead, cancellationToken);

                if (!exists)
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
            }

            if (newNotifications.Any())
            {
                _dbContext.Notifications.AddRange(newNotifications);
                await _dbContext.SaveChangesAsync(cancellationToken);
            }

            var navUrl = referenceType == "SparePartsOrder"
                ? $"/admin/parts-orders/{referenceId}"
                : $"/admin/servicerequests/{referenceId}";

            foreach (var n in newNotifications)
            {
                await BroadcastSignalRNotificationAsync(n, "Admin", cancellationToken);
            }

            await DispatchWebPushNotificationsAsync(adminUserIds, type, title, message, navUrl, referenceId, cancellationToken);
        }
        catch
        {
            // Non-blocking isolation
        }
    }

    private async Task BroadcastSignalRNotificationAsync(Notification n, string userRole, CancellationToken cancellationToken)
    {
        try
        {
            var hubType = Type.GetType("Magnavolt.Api.Hubs.NotificationHub, Magnavolt.Api");
            if (hubType == null) return;

            var genericHubContextType = typeof(IHubContext<>).MakeGenericType(hubType);
            var hubContext = _serviceProvider.GetService(genericHubContextType);
            if (hubContext == null) return;

            var clientsProp = genericHubContextType.GetProperty("Clients");
            var clients = clientsProp?.GetValue(hubContext);
            if (clients == null) return;

            var groupMethod = clients.GetType().GetMethod("Group", new[] { typeof(string) });
            if (groupMethod == null) return;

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

            var roleGroupProxy = groupMethod.Invoke(clients, new object[] { userRole == "Technician" ? "Technicians" : "Admins" });
            if (roleGroupProxy != null)
            {
                var sendAsyncMethod = typeof(HubClientsExtensions).GetMethod("SendAsync", new[] { typeof(IClientProxy), typeof(string), typeof(object), typeof(CancellationToken) });
                if (sendAsyncMethod != null)
                {
                    await (Task)sendAsyncMethod.Invoke(null, new object[] { roleGroupProxy, "NotificationsUpdated", null!, cancellationToken })!;
                }
            }
        }
        catch
        {
            // Non-blocking
        }
    }

    private async Task DispatchWebPushNotificationsAsync(
        List<long> userIds,
        string type,
        string title,
        string message,
        string navUrl,
        long referenceId,
        CancellationToken cancellationToken)
    {
        try
        {
            var subject = _configuration["VapidSettings:Subject"] ?? "mailto:admin@magnavoltuae.com";
            var publicKey = GetVapidPublicKey();
            var privateKey = _configuration["VAPID_PRIVATE_KEY"]
                ?? _configuration["VapidSettings:PrivateKey"];

            if (string.IsNullOrWhiteSpace(privateKey) || string.IsNullOrWhiteSpace(publicKey))
            {
                // Push notifications cannot be dispatched without valid VAPID credentials
                return;
            }

            var subscriptions = await _dbContext.PushSubscriptions
                .Where(p => userIds.Contains(p.UserId))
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
                    if (ex.StatusCode == System.Net.HttpStatusCode.NotFound || ex.StatusCode == System.Net.HttpStatusCode.Gone)
                    {
                        staleSubscriptions.Add(sub);
                    }
                }
                catch
                {
                    // Non-blocking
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
        var isTechnician = n.RecipientUser?.Role == "Technician" || n.Type == "ServiceJobAssigned" || n.Type == "VisitScheduleUpdated";
        var navUrl = isTechnician
            ? $"/tech/jobs/{n.ReferenceId}"
            : (n.ReferenceType == "SparePartsOrder"
                ? $"/admin/parts-orders/{n.ReferenceId}"
                : $"/admin/servicerequests/{n.ReferenceId}");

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
