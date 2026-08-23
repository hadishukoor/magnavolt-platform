using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class ServiceRequest
{
    public long Id { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public long? CustomerId { get; set; }
    public long? EquipmentId { get; set; }
    public long? AssignedStaffMemberId { get; set; }
    public ServicePriority Priority { get; set; } = ServicePriority.Normal;
    public ServiceRequestStatus Status { get; set; } = ServiceRequestStatus.PendingReview;
    public ServiceRequestType ServiceType { get; set; } = ServiceRequestType.Standard;
    public DateTime? PreferredVisitDate { get; set; }
    public string ProblemDescription { get; set; } = string.Empty;

    // Contact & Service Location Snapshot Fields
    public string? BusinessName { get; set; }
    public string? ContactPerson { get; set; }
    public string? CustomerPhone { get; set; }
    public string? WhatsAppNumber { get; set; }
    public string? LocationArea { get; set; }
    public string? ServiceAddress { get; set; }
    public string? LandmarkNotes { get; set; }

    // Machinery Snapshot Fields
    public string? EquipmentType { get; set; }
    public string? EquipmentModel { get; set; }
    public string? AdditionalNotes { get; set; }

    // Diagnostic Investigation Fields
    public string? DiagnosticFindings { get; set; }
    public string? RecommendedScope { get; set; }
    public decimal? EstimatedLaborHours { get; set; }
    public DateTime? DiagnosedAt { get; set; }

    public DateTime? ClosedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Extended Location & Map Fields
    public string? LocationName { get; set; }
    public string? MapUrl { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }

    // Creation & Audit Origin
    public string? CreationSource { get; set; }
    public long? CreatedByUserId { get; set; }
    public User? CreatedByUser { get; set; }

    // Navigation Properties
    public Customer? Customer { get; set; }
    public Equipment? Equipment { get; set; }
    public StaffMember? AssignedStaffMember { get; set; }
    public ICollection<Quotation> Quotations { get; set; } = new List<Quotation>();
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
    public ICollection<EquipmentServiceHistory> ServiceHistories { get; set; } = new List<EquipmentServiceHistory>();
    public ICollection<ServiceRequestAttachment> Attachments { get; set; } = new List<ServiceRequestAttachment>();
    public ICollection<ServiceRequestPart> RequiredParts { get; set; } = new List<ServiceRequestPart>();
}
