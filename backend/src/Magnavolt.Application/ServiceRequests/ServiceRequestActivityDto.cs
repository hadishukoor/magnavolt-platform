namespace Magnavolt.Application.ServiceRequests;

public class ServiceRequestActivityDto
{
    public long Id { get; set; }
    public string Action { get; set; } = string.Empty;
    public string PerformedByUsername { get; set; } = string.Empty;
    public string PerformedByRole { get; set; } = string.Empty;
    public bool IsOverride { get; set; }
    public string? OverrideReason { get; set; }
    public DateTime CreatedAt { get; set; }
}
