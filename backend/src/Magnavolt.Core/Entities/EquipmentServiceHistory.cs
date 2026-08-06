namespace Magnavolt.Core.Entities;

public class EquipmentServiceHistory
{
    public long Id { get; set; }
    public long EquipmentId { get; set; }
    public long ServiceRequestId { get; set; }
    public long PerformedByUserId { get; set; }
    public DateTime VisitDate { get; set; } = DateTime.UtcNow;
    public string WorkSummary { get; set; } = string.Empty;

    // Navigation Properties
    public Equipment Equipment { get; set; } = null!;
    public ServiceRequest ServiceRequest { get; set; } = null!;
    public User PerformedByUser { get; set; } = null!;
}
