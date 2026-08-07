using System.ComponentModel.DataAnnotations;

namespace Magnavolt.Application.Staff;

public class UpdateStaffMemberDto
{
    [Required(ErrorMessage = "Staff name is required.")]
    [StringLength(100, ErrorMessage = "Staff name cannot exceed 100 characters.")]
    public string StaffName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Phone number is required.")]
    [StringLength(20, ErrorMessage = "Phone number cannot exceed 20 characters.")]
    public string PhoneNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Expertise is required.")]
    [StringLength(255, ErrorMessage = "Expertise cannot exceed 255 characters.")]
    public string Expertise { get; set; } = string.Empty;

    [StringLength(255, ErrorMessage = "Remarks cannot exceed 255 characters.")]
    public string? Remarks { get; set; }

    public bool IsActive { get; set; } = true;
}
