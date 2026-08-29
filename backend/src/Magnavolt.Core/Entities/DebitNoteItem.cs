namespace Magnavolt.Core.Entities;

public class DebitNoteItem
{
    public long Id { get; set; }
    public long DebitNoteId { get; set; }
    public string Description { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; } = 0.00m;
    public decimal TotalPrice { get; set; } = 0.00m;

    // Navigation Properties
    [System.Text.Json.Serialization.JsonIgnore]
    public DebitNote DebitNote { get; set; } = null!;
}
