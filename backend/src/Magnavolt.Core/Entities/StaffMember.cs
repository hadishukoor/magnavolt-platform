namespace Magnavolt.Core.Entities;

public class StaffMember
{
    public long Id { get; set; }
    public string StaffName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Expertise { get; set; } = string.Empty;
    public string? Remarks { get; set; }
    public long? UserId { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public User? User { get; set; }
    public ICollection<ServiceRequest> AssignedServiceRequests { get; set; } = new List<ServiceRequest>();
}
