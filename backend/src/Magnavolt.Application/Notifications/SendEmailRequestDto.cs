namespace Magnavolt.Application.Notifications;

public class SendEmailRequestDto
{
    /// <summary>
    /// Optional override recipient email. If null/empty, backend defaults to customer's stored email.
    /// </summary>
    public string? OverrideRecipientEmail { get; set; }

    /// <summary>
    /// Optional custom message notes appended to email body.
    /// </summary>
    public string? CustomNotes { get; set; }
}
