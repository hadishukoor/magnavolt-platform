namespace Magnavolt.Application.Dashboard;

public class RecentActivityDto
{
    public long Id { get; set; }
    public string EntityName { get; set; } = string.Empty;
    public long EntityId { get; set; }
    public string ActionText { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
