namespace Magnavolt.Application.Public;

public class ServiceRequestStatusPublicDto
{
    public string ReferenceCode { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string StatusDescription { get; set; } = string.Empty;
    public string Priority { get; set; } = string.Empty;
    public string? EquipmentSummary { get; set; }
    public DateTime? PreferredVisitDate { get; set; }
    public DateTime CreatedAt { get; set; }
}
