using System.ComponentModel.DataAnnotations;

namespace Magnavolt.Application.Public;

public class CreatePublicInquiryDto
{
    [Required(ErrorMessage = "First name is required.")]
    [StringLength(50, ErrorMessage = "First name cannot exceed 50 characters.")]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Last name is required.")]
    [StringLength(50, ErrorMessage = "Last name cannot exceed 50 characters.")]
    public string LastName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Phone number is required.")]
    [StringLength(20, ErrorMessage = "Phone number cannot exceed 20 characters.")]
    public string Phone { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Invalid email format.")]
    [StringLength(100, ErrorMessage = "Email cannot exceed 100 characters.")]
    public string Email { get; set; } = string.Empty;

    [StringLength(100, ErrorMessage = "Company name cannot exceed 100 characters.")]
    public string? CompanyName { get; set; }

    [StringLength(100, ErrorMessage = "Equipment type cannot exceed 100 characters.")]
    public string? EquipmentType { get; set; }

    [Required(ErrorMessage = "Problem description is required.")]
    public string ProblemDescription { get; set; } = string.Empty;

    public DateTime? PreferredVisitDate { get; set; }

    [Range(1, 3, ErrorMessage = "Urgency must be 1 (Routine), 2 (Priority), or 3 (Emergency).")]
    public int Urgency { get; set; } = 1;

    [StringLength(100, ErrorMessage = "Location name cannot exceed 100 characters.")]
    public string? LocationName { get; set; }

    [StringLength(100, ErrorMessage = "Location area cannot exceed 100 characters.")]
    public string? LocationArea { get; set; }

    [StringLength(255, ErrorMessage = "Service address cannot exceed 255 characters.")]
    public string? ServiceAddress { get; set; }

    [StringLength(255, ErrorMessage = "Landmark notes cannot exceed 255 characters.")]
    public string? LandmarkNotes { get; set; }

    [StringLength(500, ErrorMessage = "Map URL cannot exceed 500 characters.")]
    public string? MapUrl { get; set; }

    public Microsoft.AspNetCore.Http.IFormFileCollection? Attachments { get; set; }
}
