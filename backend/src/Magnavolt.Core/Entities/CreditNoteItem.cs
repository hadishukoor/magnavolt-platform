namespace Magnavolt.Core.Entities;

public class CreditNoteItem
{
    public long Id { get; set; }
    public long CreditNoteId { get; set; }
    public string Description { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; } = 0.00m;
    public decimal TotalPrice { get; set; } = 0.00m;

    // Navigation Properties
    [System.Text.Json.Serialization.JsonIgnore]
    public CreditNote CreditNote { get; set; } = null!;
}
