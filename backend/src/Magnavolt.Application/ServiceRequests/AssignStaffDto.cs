using System.ComponentModel.DataAnnotations;

namespace Magnavolt.Application.ServiceRequests;

public class AssignStaffDto
{
    [Required(ErrorMessage = "Staff member ID is required.")]
    public long StaffMemberId { get; set; }
}
