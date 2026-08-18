namespace Magnavolt.Application.Staff;

public class TechnicianJobSummaryDto
{
    public long Id { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string StageName { get; set; } = string.Empty;
    public string CustomerOrBusinessName { get; set; } = string.Empty;
    public int Priority { get; set; }
    public DateTime? PreferredVisitDate { get; set; }
    public DateTime UpdatedAt { get; set; }
}
