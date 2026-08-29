using Magnavolt.Core.Enums;

namespace Magnavolt.Core.Entities;

public class FinancialOpeningBalance
{
    public long Id { get; set; }
    public long? CustomerId { get; set; }
    public long? CompanyId { get; set; }
    public DateTime EffectiveDate { get; set; } = DateTime.UtcNow;
    public FinancialAdjustmentType BalanceType { get; set; } = FinancialAdjustmentType.Debit;
    public decimal Amount { get; set; } = 0.00m;
    public string CurrencyCode { get; set; } = "AED";
    public string Description { get; set; } = "Opening Balance";
    public string? Reference { get; set; }
    public string? Notes { get; set; }
    public long? CreatedByUserId { get; set; }
    public string? CreatedByName { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public Customer? Customer { get; set; }
    public Company? Company { get; set; }
    public User? CreatedByUser { get; set; }
}
