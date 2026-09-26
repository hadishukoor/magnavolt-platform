namespace Magnavolt.Application.Staff;

public class StaffLifecycleStatusDto
{
    public long Id { get; set; }
    public string StaffName { get; set; } = string.Empty;
    public string? Username { get; set; }
    public bool IsActive { get; set; }
    public bool IsSystemSeed { get; set; }
    public bool HasAccount { get; set; }

    // Operational dependency counts
    public int AssignedJobsCount { get; set; }
    public int CreatedServiceRequestsCount { get; set; }
    public int QuotationsCount { get; set; }
    public int InvoicesCount { get; set; }
    public int EquipmentServiceHistoryCount { get; set; }
    public int StockMovementsCount { get; set; }
    public int FinancialTransactionsCount { get; set; }

    // Deletion eligibility
    public bool CanPermanentlyDelete { get; set; }
    public string? DeleteBlockedReason { get; set; }
    public List<string> BlockedReasons { get; set; } = new();
}
