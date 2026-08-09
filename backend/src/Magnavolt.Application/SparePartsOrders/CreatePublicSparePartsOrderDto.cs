using System.ComponentModel.DataAnnotations;

namespace Magnavolt.Application.SparePartsOrders;

public class CreatePublicSparePartsOrderDto
{
    [Required]
    public long PartId { get; set; }

    [Range(1, 1000)]
    public int Quantity { get; set; } = 1;

    [Required]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    public string LastName { get; set; } = string.Empty;

    public string? CompanyName { get; set; }

    [Required]
    public string Phone { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string DeliveryAddress { get; set; } = string.Empty;

    public string City { get; set; } = "Dubai";
    public string? DeliveryArea { get; set; }
    public string? DeliveryNotes { get; set; }
    public string? TechnicalSpecifications { get; set; }
}
