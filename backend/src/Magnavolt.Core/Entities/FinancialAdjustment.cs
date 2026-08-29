using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class FinancialAdjustment
{
    public long Id { get; set; }
    public string ReferenceNumber { get; set; } = string.Empty;
    public long? CustomerId { get; set; }
    public long? CompanyId { get; set; }
    public FinancialAdjustmentType AdjustmentType { get; set; } = FinancialAdjustmentType.Debit;
    public decimal Amount { get; set; } = 0.00m;
    public DateTime EffectiveDate { get; set; } = DateTime.UtcNow;
    public string Reason { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public long? CreatedByUserId { get; set; }
    public string? CreatedByName { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public Customer? Customer { get; set; }
    public Company? Company { get; set; }
}
