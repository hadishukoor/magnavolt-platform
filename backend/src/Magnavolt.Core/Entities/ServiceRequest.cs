using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class ServiceRequest
{
    public long Id { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public long CustomerId { get; set; }
    public long? EquipmentId { get; set; }
    public long? AssignedStaffMemberId { get; set; }
    public ServicePriority Priority { get; set; } = ServicePriority.Normal;
    public ServiceRequestStatus Status { get; set; } = ServiceRequestStatus.PendingReview;
    public DateTime? PreferredVisitDate { get; set; }
    public string ProblemDescription { get; set; } = string.Empty;

    // Diagnostic Investigation Fields (Phase 5A)
    public string? DiagnosticFindings { get; set; }
    public string? RecommendedScope { get; set; }
    public decimal? EstimatedLaborHours { get; set; }
    public DateTime? DiagnosedAt { get; set; }

    public DateTime? ClosedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public Customer Customer { get; set; } = null!;
    public Equipment? Equipment { get; set; }
    public StaffMember? AssignedStaffMember { get; set; }
    public ICollection<Quotation> Quotations { get; set; } = new List<Quotation>();
    public ICollection<EquipmentServiceHistory> ServiceHistories { get; set; } = new List<EquipmentServiceHistory>();
    public ICollection<ServiceRequestAttachment> Attachments { get; set; } = new List<ServiceRequestAttachment>();
}
