using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class Invoice
{
    public long Id { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public long QuotationId { get; set; }
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Issued;
    public string PaymentTerms { get; set; } = "Net 30 Days";
    public decimal VatRate { get; set; } = 5.00m;
    public string CurrencyCode { get; set; } = "AED";
    public decimal Subtotal { get; set; } = 0.00m;
    public decimal VatAmount { get; set; } = 0.00m;
    public decimal GrandTotal { get; set; } = 0.00m;
    public DateTime IssuedAt { get; set; } = DateTime.UtcNow;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public Quotation Quotation { get; set; } = null!;
    public ICollection<InvoiceItem> Items { get; set; } = new List<InvoiceItem>();
}
