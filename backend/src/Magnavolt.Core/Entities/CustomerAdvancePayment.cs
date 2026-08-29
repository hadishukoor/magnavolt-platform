namespace Magnavolt.Core.Entities;

public class CustomerAdvancePayment
{
    public long Id { get; set; }
    public string ReceiptNumber { get; set; } = string.Empty;
    public long? CustomerId { get; set; }
    public long? CompanyId { get; set; }
    public decimal Amount { get; set; } = 0.00m;
    public decimal AllocatedAmount { get; set; } = 0.00m;
    public decimal UnallocatedBalance { get; set; } = 0.00m;
    public DateTime PaymentDate { get; set; } = DateTime.UtcNow;
    public string PaymentMethod { get; set; } = "Bank Transfer";
    public string? PaymentReference { get; set; }
    public string? Notes { get; set; }
    public long? CreatedByUserId { get; set; }
    public string? CreatedByName { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public Customer? Customer { get; set; }
    public Company? Company { get; set; }
    public ICollection<PaymentAllocation> Allocations { get; set; } = new List<PaymentAllocation>();
}
