namespace Magnavolt.Core.Entities;

public class Company
{
    public long Id { get; set; }
    public string CompanyName { get; set; } = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C";
    public string? TradeLicenseNumber { get; set; } = "CN-1092834";
    public string? TrnNumber { get; set; } = "100492817200003";
    public string? Address { get; set; } = "P.O. Box 94821, Dubai & Abu Dhabi";
    public string City { get; set; } = "Dubai";
    public string ContactPhone { get; set; } = "+971 4 888 9900";
    public string ContactEmail { get; set; } = "info@magnavolt.ae";
    public string Website { get; set; } = "www.magnavolt.ae";
    
    // Master Bank Remittance Details
    public string BankName { get; set; } = "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)";
    public string BankAccountName { get; set; } = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C";
    public string Iban { get; set; } = "AE48 0260 0000 1234 5678 901";
    public string SwiftCode { get; set; } = "CBDUAE2X";

    // Branding & Media
    public string LogoUrl { get; set; } = "assets/logo/primary/primary.png";

    // Master Default Terms
    public string DefaultPaymentTerms { get; set; } = "Net 30 Days";
    public int DefaultWarrantyDuration { get; set; } = 90;
    public string DefaultWarrantyUnit { get; set; } = "Days";
    public string DefaultWarrantyDescription { get; set; } = "Commercial warranty on OEM spare parts & workmanship";
    public string DefaultCurrency { get; set; } = "AED";
    public string DefaultFooterText { get; set; } = "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE";
    public string QuotationFooterText { get; set; } = "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Quotation  |  P.O. Box 94821, Dubai, UAE";
    public string InvoiceFooterText { get; set; } = "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Tax Invoice  |  P.O. Box 94821, Dubai, UAE";
    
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
}
