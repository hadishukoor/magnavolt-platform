namespace Magnavolt.Application.Pdf;

public record QuotationPdfItemViewModel(
    int Index,
    string ItemDescription,
    int? Quantity,
    decimal? UnitPriceAed,
    decimal TotalPriceAed,
    bool IsLabor = false,
    string? ItemName = null,
    string? Brand = null,
    string? Model = null,
    string Unit = "PCS",
    decimal DiscountAmountAed = 0.00m
);

public class QuotationPdfViewModel
{
    // Primary Company Master Information (UAE)
    public string CompanyName { get; set; } = string.Empty;
    public string CompanyAddress { get; set; } = string.Empty;
    public string CompanyCity { get; set; } = string.Empty;
    public string CompanyPhone { get; set; } = string.Empty;
    public string CompanyEmail { get; set; } = string.Empty;
    public string CompanyWebsite { get; set; } = string.Empty;
    public string TradeLicenseNumber { get; set; } = string.Empty;
    public string CompanyTrn { get; set; } = string.Empty;
    public string LogoUrl { get; set; } = string.Empty;

    // Bank Payment Remittance Details (from Primary Company Settings)
    public bool HasBankConfigured { get; set; } = false;
    public string BankName { get; set; } = string.Empty;
    public string BankAccountName { get; set; } = string.Empty;
    public string BankAccountNumber { get; set; } = string.Empty;
    public string Iban { get; set; } = string.Empty;
    public string Currency { get; set; } = "AED";
    public string BankBranch { get; set; } = string.Empty;
    public string SwiftCode { get; set; } = string.Empty;

    // Quotation Identification & Validity
    public string QuotationNumber { get; set; } = string.Empty;
    public bool IsCommercialQuotation { get; set; } = false;
    public string RevisionText { get; set; } = string.Empty;
    public string StatusText { get; set; } = "Draft";
    public DateTime IssueDate { get; set; } = DateTime.UtcNow;
    public DateTime ValidUntil { get; set; } = DateTime.UtcNow.AddDays(30);

    // Customer / Corporate Client Information
    public string CustomerName { get; set; } = string.Empty;
    public string ClientCompanyName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string ClientTrn { get; set; } = string.Empty;
    public string ServiceAddress { get; set; } = string.Empty;

    // Workflow & Commercial References
    public string ServiceTicketRef { get; set; } = string.Empty;
    public string LinkedQuotationRef { get; set; } = string.Empty;
    public string ProjectName { get; set; } = string.Empty;
    public string CustomerReference { get; set; } = string.Empty;
    public string AttentionTo { get; set; } = string.Empty;

    // Terms & Delivery
    public string PaymentTerms { get; set; } = string.Empty;
    public string DeliveryTerms { get; set; } = string.Empty;
    public string DeliveryTimeline { get; set; } = string.Empty;
    public string InstallationScope { get; set; } = string.Empty;
    public string Exclusions { get; set; } = string.Empty;
    public string GeneralTerms { get; set; } = string.Empty;
    public string CurrencyCode { get; set; } = "AED";

    // Project Remarks & Scope
    public string LeadEngineerName { get; set; } = string.Empty;
    public string EstimatedDuration { get; set; } = string.Empty;
    public string ScopeSummary { get; set; } = string.Empty;
    public string DiagnosticFindings { get; set; } = string.Empty;
    public string RecommendedScope { get; set; } = string.Empty;
    public string WarrantyFormatted { get; set; } = string.Empty;

    // Server-Authoritative Commercial Totals (AED)
    public decimal SparePartsSubtotalAed { get; set; }
    public decimal LaborSubtotalAed { get; set; }
    public decimal AdditionalChargesAed { get; set; }
    public string AdditionalChargesDescription { get; set; } = string.Empty;
    public decimal SubtotalAed { get; set; }
    public decimal DiscountAmountAed { get; set; }
    public decimal TaxableSubtotalAed { get; set; }
    public bool IsVatApplied { get; set; }
    public decimal VatRate { get; set; } = 5.00m;
    public decimal VatAmountAed { get; set; }
    public decimal GrandTotalAed { get; set; }

    // Signatories
    public string PreparedByName { get; set; } = string.Empty;
    public string PreparedByRole { get; set; } = string.Empty;
    public string ReviewedByName { get; set; } = string.Empty;
    public string ReviewedByRole { get; set; } = string.Empty;
    public string ApprovedByName { get; set; } = string.Empty;
    public string ApprovedByRole { get; set; } = string.Empty;

    public List<QuotationPdfItemViewModel> Items { get; set; } = new();
}
