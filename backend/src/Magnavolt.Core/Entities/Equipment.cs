namespace Magnavolt.Core.Entities;

public class Equipment
{
    public long Id { get; set; }
    public long CompanyId { get; set; }
    public string EquipmentType { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string SerialNumber { get; set; } = string.Empty;
    public string? LocationNotes { get; set; }
    public bool IsArchived { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public Company Company { get; set; } = null!;
    public ICollection<ServiceRequest> ServiceRequests { get; set; } = new List<ServiceRequest>();
    public ICollection<EquipmentServiceHistory> ServiceHistories { get; set; } = new List<EquipmentServiceHistory>();
}
