namespace Magnavolt.Application.Notifications;

public record PushSubscriptionDto(
    string Endpoint,
    string P256dh,
    string Auth
);

public record VapidPublicKeyDto(
    string PublicKey
);
