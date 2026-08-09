using System.ComponentModel.DataAnnotations;

namespace Magnavolt.Application.SparePartsOrders;

public class UpdateSparePartsOrderStatusDto
{
    [Required]
    public string Status { get; set; } = string.Empty;

    public string? AdminNotes { get; set; }
}

public class RecordSparePartsPaymentDto
{
    [Required]
    [Range(0.01, 1000000.00)]
    public decimal Amount { get; set; }

    public DateTime? PaymentDate { get; set; }

    [Required]
    public string PaymentMethod { get; set; } = "Bank Transfer";

    public string? PaymentReference { get; set; }
    public string? Notes { get; set; }
}
