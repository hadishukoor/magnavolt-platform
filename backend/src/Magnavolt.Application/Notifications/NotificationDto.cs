namespace Magnavolt.Application.Notifications;

public record NotificationDto(
    long Id,
    long RecipientUserId,
    string Type,
    string Title,
    string Message,
    string ReferenceType,
    long ReferenceId,
    bool IsRead,
    DateTime CreatedAt,
    DateTime? ReadAt,
    string NavigationUrl
);

public record NotificationSummaryDto(
    IReadOnlyList<NotificationDto> Items,
    int UnreadCount
);
