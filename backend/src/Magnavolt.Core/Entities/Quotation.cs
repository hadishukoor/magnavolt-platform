using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class Quotation
{
    public long Id { get; set; }
    public string QuotationNumber { get; set; } = string.Empty;
    public long ServiceRequestId { get; set; }
    public long? ParentQuotationId { get; set; }
    public QuotationStatus Status { get; set; } = QuotationStatus.Draft;
    public decimal VatRate { get; set; } = 5.00m;
    public string CurrencyCode { get; set; } = "AED";
    public decimal Subtotal { get; set; } = 0.00m;
    public decimal VatAmount { get; set; } = 0.00m;
    public decimal GrandTotal { get; set; } = 0.00m;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public ServiceRequest ServiceRequest { get; set; } = null!;
    public Quotation? ParentQuotation { get; set; }
    public ICollection<Quotation> ChildRevisions { get; set; } = new List<Quotation>();
    public ICollection<QuotationItem> Items { get; set; } = new List<QuotationItem>();
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
}
