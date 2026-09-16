namespace Magnavolt.Application.Pdf;

public record InvoicePdfItemViewModel(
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

public class InvoicePdfViewModel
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

    // Invoice Identification & Workflow Classification
    public string InvoiceNumber { get; set; } = string.Empty;
    public string InvoiceType { get; set; } = "Standard";
    public bool IsCommercialInvoice { get; set; } = false;
    public string InvoiceStatusText { get; set; } = "Issued";
    public bool IsPaid { get; set; } = false;
    public DateTime IssuedAt { get; set; } = DateTime.UtcNow;
    public DateTime DueDate { get; set; } = DateTime.UtcNow.AddDays(30);
    public DateTime? DateOfSupply { get; set; }
    public DateTime? FinalizedAt { get; set; }

    // Customer / Corporate Client Information
    public string CustomerName { get; set; } = string.Empty;
    public string ClientCompanyName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string ClientTrn { get; set; } = string.Empty;
    public string ServiceAddress { get; set; } = string.Empty;

    // Workflow Traceability & Metadata
    public string ServiceTicketRef { get; set; } = string.Empty;
    public string? LinkedQuotationRef { get; set; }
    public string ProjectName { get; set; } = string.Empty;
    public string CustomerReference { get; set; } = string.Empty;
    public string AttentionTo { get; set; } = string.Empty;
    public string PaymentTerms { get; set; } = string.Empty;
    public string CurrencyCode { get; set; } = "AED";

    // Project Remarks & Scope
    public string LeadEngineerName { get; set; } = string.Empty;
    public string EstimatedDuration { get; set; } = string.Empty;
    public string ScopeSummary { get; set; } = string.Empty;
    public string WarrantyFormatted { get; set; } = string.Empty;

    // Bank Payment Remittance Details (Default or Invoice Override)
    public bool HasBankConfigured { get; set; } = false;
    public string BankName { get; set; } = string.Empty;
    public string BankAccountName { get; set; } = string.Empty;
    public string BankAccountNumber { get; set; } = string.Empty;
    public string Iban { get; set; } = string.Empty;
    public string Currency { get; set; } = "AED";
    public string BankBranch { get; set; } = string.Empty;
    public string SwiftCode { get; set; } = string.Empty;

    // Server-Authoritative Commercial Totals (AED)
    public decimal SparePartsSubtotalAed { get; set; }
    public decimal LaborSubtotalAed { get; set; }
    public decimal SubtotalAed { get; set; }
    public decimal DiscountAmountAed { get; set; }
    public decimal TaxableSubtotalAed { get; set; }
    public bool IsVatApplied { get; set; }
    public decimal VatRate { get; set; } = 5.00m;
    public decimal VatAmountAed { get; set; }
    public decimal GrandTotalAed { get; set; }
    public decimal PaidAmountAed { get; set; }
    public decimal BalanceDueAed { get; set; }

    // Verified Payment Receipt Information (When Paid or Partially Paid)
    public string? PaymentMethod { get; set; }
    public DateTime? PaymentDate { get; set; }
    public string? PaymentReference { get; set; }

    // Signatories
    public string PreparedByName { get; set; } = string.Empty;
    public string PreparedByRole { get; set; } = string.Empty;
    public string ReviewedByName { get; set; } = string.Empty;
    public string ReviewedByRole { get; set; } = string.Empty;
    public string ApprovedByName { get; set; } = string.Empty;
    public string ApprovedByRole { get; set; } = string.Empty;

    public List<InvoicePdfItemViewModel> Items { get; set; } = new();
}
