using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Notifications;

namespace Magnavolt.Application.Common.Interfaces;

public interface INotificationService
{
    Task<Result<NotificationSummaryDto>> GetNotificationsAsync(long userId, CancellationToken cancellationToken = default);
    Task<Result<NotificationSummaryDto>> GetAdminNotificationsAsync(long userId, CancellationToken cancellationToken = default);
    Task<Result<int>> GetUnreadCountAsync(long userId, CancellationToken cancellationToken = default);
    Task<Result<bool>> MarkAsReadAsync(long userId, long notificationId, CancellationToken cancellationToken = default);
    Task<Result<bool>> MarkAllAsReadAsync(long userId, CancellationToken cancellationToken = default);
    Task CreateNotificationForUserAsync(long userId, string type, string title, string message, string referenceType, long referenceId, CancellationToken cancellationToken = default);
    Task CreateNotificationForAdminsAsync(string type, string title, string message, string referenceType, long referenceId, CancellationToken cancellationToken = default);
    Task<Result<bool>> SavePushSubscriptionAsync(long userId, PushSubscriptionDto dto, string? userAgent, CancellationToken cancellationToken = default);
    Task<Result<bool>> RemovePushSubscriptionAsync(long userId, string endpoint, CancellationToken cancellationToken = default);
    string GetVapidPublicKey();
}
