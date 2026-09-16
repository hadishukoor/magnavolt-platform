namespace Magnavolt.Core.Entities;

public class Company
{
    public long Id { get; set; }
    public string CompanyName { get; set; } = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C";
    public string? TradeLicenseNumber { get; set; } = "CN-6650361";
    public string? TrnNumber { get; set; }
    public string? Address { get; set; } = "Musaffah 32, Abu Dhabi, United Arab Emirates";
    public string City { get; set; } = "Abu Dhabi";
    public string ContactPhone { get; set; } = "+971 55 962 0032";
    public string ContactEmail { get; set; } = "admin@magnavoltuae.com";
    public string Website { get; set; } = "magnavoltuae.com";
    
    // Master Bank Remittance Details
    public string BankName { get; set; } = "RAK Bank";
    public string BankAccountName { get; set; } = "Magnavolt Technical Services LLC - S.P.C";
    public string? BankAccountNumber { get; set; } = "0393735724001";
    public string Iban { get; set; } = "AE100400000039375724001";
    public string? BankBranch { get; set; } = "Mussaffah, Abu Dhabi";
    public string SwiftCode { get; set; } = string.Empty;

    // Branding & Media
    public string LogoUrl { get; set; } = "assets/branding/logos/horizontal/magnavolt-logo-horizontal-dark.png";

    // Master Default Terms
    public string DefaultPaymentTerms { get; set; } = string.Empty;
    public int DefaultWarrantyDuration { get; set; } = 0;
    public string DefaultWarrantyUnit { get; set; } = string.Empty;
    public string DefaultWarrantyDescription { get; set; } = string.Empty;
    public string DefaultCurrency { get; set; } = "AED";
    public string DefaultFooterText { get; set; } = "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com";
    public string QuotationFooterText { get; set; } = "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com";
    public string InvoiceFooterText { get; set; } = "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com";
    
    // Management & Document Identity (Configurable via Admin Company Settings)
    public string? OwnerName { get; set; }
    public string? OwnerDesignation { get; set; } = "Managing Director / Owner";
    public string? ManagerName { get; set; }
    public string? ManagerDesignation { get; set; } = "Operations Director / General Manager";
    public string DocumentSignatory { get; set; } = "Owner"; // "Owner" or "Manager"

    // Master VAT / Tax Configuration (Approved UAE 5% Model)
    public decimal DefaultVatRate { get; set; } = 5.00m;
    public bool IsVatEnabledDefault { get; set; } = true;

    public bool IsArchived { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public ICollection<Customer> Customers { get; set; } = new List<Customer>();
    public ICollection<Equipment> Equipment { get; set; } = new List<Equipment>();
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
    public ICollection<CreditNote> CreditNotes { get; set; } = new List<CreditNote>();
    public ICollection<DebitNote> DebitNotes { get; set; } = new List<DebitNote>();
    public ICollection<FinancialOpeningBalance> OpeningBalances { get; set; } = new List<FinancialOpeningBalance>();
    public ICollection<FinancialWriteOff> WriteOffs { get; set; } = new List<FinancialWriteOff>();
    public ICollection<CustomerAdvancePayment> AdvancePayments { get; set; } = new List<CustomerAdvancePayment>();
    public ICollection<FinancialAdjustment> Adjustments { get; set; } = new List<FinancialAdjustment>();
}
