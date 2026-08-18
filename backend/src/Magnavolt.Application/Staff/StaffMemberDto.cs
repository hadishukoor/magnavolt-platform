namespace Magnavolt.Application.Staff;

public class StaffMemberDto
{
    public long Id { get; set; }
    public string StaffName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Expertise { get; set; } = string.Empty;
    public string? Remarks { get; set; }
    public bool IsActive { get; set; }
    public long? UserId { get; set; }
    public string? Username { get; set; }
    public string? Email { get; set; }
    public bool HasAccount { get; set; }
    public string? UserRole { get; set; }
    public bool? IsUserActive { get; set; }

    // Workload breakdown metrics
    public int AssignedJobsCount { get; set; }
    public int ActiveJobsCount { get; set; }
    public int WaitingJobsCount { get; set; }
    public int CompletedJobsCount { get; set; }
    public int AssignedActiveJobsCount { get; set; } // Backward-compatible alias for AssignedJobsCount
    public List<TechnicianJobSummaryDto> ActiveJobs { get; set; } = new();

    // Availability & Account state
    public bool IsAvailable { get; set; } = true;
    public string AvailabilityStatus { get; set; } = "Active"; // "Active" | "Inactive"
    public string? CurrentActiveJobReference { get; set; }
    public string? CurrentActiveJobStatus { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
