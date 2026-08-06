namespace Magnavolt.Core.Entities;

public class StaffMember
{
    public long Id { get; set; }
    public string StaffName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Expertise { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}
