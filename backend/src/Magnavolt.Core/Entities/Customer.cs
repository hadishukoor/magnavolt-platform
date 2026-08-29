namespace Magnavolt.Core.Entities;

public class Customer
{
    public long Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public long? CompanyId { get; set; }
    public bool IsArchived { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public Company? Company { get; set; }
    public ICollection<ServiceRequest> ServiceRequests { get; set; } = new List<ServiceRequest>();
    public ICollection<CustomerLocation> Locations { get; set; } = new List<CustomerLocation>();
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
    public ICollection<CreditNote> CreditNotes { get; set; } = new List<CreditNote>();
    public ICollection<DebitNote> DebitNotes { get; set; } = new List<DebitNote>();
    public ICollection<FinancialOpeningBalance> OpeningBalances { get; set; } = new List<FinancialOpeningBalance>();
    public ICollection<FinancialWriteOff> WriteOffs { get; set; } = new List<FinancialWriteOff>();
    public ICollection<CustomerAdvancePayment> AdvancePayments { get; set; } = new List<CustomerAdvancePayment>();
    public ICollection<FinancialAdjustment> Adjustments { get; set; } = new List<FinancialAdjustment>();
}
