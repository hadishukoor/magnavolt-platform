namespace Magnavolt.Core.Entities;

public class Notification
{
    public long Id { get; set; }
    public long RecipientUserId { get; set; }
    public string Type { get; set; } = string.Empty; // "NewServiceRequest", "NewSparePartsOrder"
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string ReferenceType { get; set; } = string.Empty; // "ServiceRequest", "SparePartsOrder"
    public long ReferenceId { get; set; }
    public bool IsRead { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ReadAt { get; set; }

    // Navigation Property
    public User? RecipientUser { get; set; }
}
