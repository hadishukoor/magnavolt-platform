namespace Magnavolt.Core.Entities;

public class ServiceRequestAttachment
{
    public long Id { get; set; }
    public long ServiceRequestId { get; set; }
    public string StorageKey { get; set; } = string.Empty; // Server GUID filename
    public string OriginalFileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public ServiceRequest? ServiceRequest { get; set; }
}
