namespace Magnavolt.Application.Notifications;

public class WhatsAppUrlResponseDto
{
    public string WhatsAppUrl { get; set; } = string.Empty;
    public string RecipientPhone { get; set; } = string.Empty;
    public string PreformattedMessage { get; set; } = string.Empty;
}
