namespace Magnavolt.Core.Entities;

public class FinancialWriteOff
{
    public long Id { get; set; }
    public string ReferenceNumber { get; set; } = string.Empty;
    public long? CustomerId { get; set; }
    public long? CompanyId { get; set; }
    public long InvoiceId { get; set; }
    public decimal Amount { get; set; } = 0.00m;
    public string Reason { get; set; } = string.Empty;
    public DateTime WrittenOffAt { get; set; } = DateTime.UtcNow;
    public long AuthorizedByUserId { get; set; }
    public string? AuthorizedByName { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public Customer? Customer { get; set; }
    public Company? Company { get; set; }
    public Invoice Invoice { get; set; } = null!;
}
