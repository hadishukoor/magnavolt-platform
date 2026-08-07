namespace Magnavolt.Application.Staff;

public class StaffMemberDto
{
    public long Id { get; set; }
    public string StaffName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Expertise { get; set; } = string.Empty;
    public string? Remarks { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
