namespace Magnavolt.Application.Pdf;

public record InvoicePdfItemViewModel(
    int Index,
    string ItemDescription,
    int Quantity,
    decimal UnitPriceAed,
    decimal TotalPriceAed
);

public class InvoicePdfViewModel
{
    public string CompanyName { get; set; } = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C";
    public string CompanyAddress { get; set; } = "P.O. Box 94821, Dubai & Abu Dhabi, United Arab Emirates";
    public string CompanyCity { get; set; } = "Dubai";
    public string CompanyPhone { get; set; } = "+971 4 888 9900";
    public string CompanyEmail { get; set; } = "info@magnavolt.ae";
    public string CompanyWebsite { get; set; } = "www.magnavolt.ae";
    public string TradeLicenseNumber { get; set; } = "CN-1092834";
    public string CompanyTrn { get; set; } = "100492817200003";

    public string InvoiceNumber { get; set; } = string.Empty;
    public string InvoiceStatusText { get; set; } = "Issued";
    public bool IsPaid { get; set; } = false;
    public DateTime IssuedAt { get; set; } = DateTime.UtcNow;
    public DateTime DueDate { get; set; } = DateTime.UtcNow.AddDays(30);

    public string CustomerName { get; set; } = string.Empty;
    public string ClientCompanyName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string ClientTrn { get; set; } = string.Empty;

    public string ServiceTicketRef { get; set; } = string.Empty;
    public string LinkedQuotationRef { get; set; } = string.Empty;
    public string PaymentTerms { get; set; } = "Net 30 Days";
    public string CurrencyCode { get; set; } = "AED";

    public string LeadEngineerName { get; set; } = "Senior Engineering Specialist";
    public string EstimatedDuration { get; set; } = "Completed Execution";
    public string ScopeSummary { get; set; } = string.Empty;
    public string WarrantyFormatted { get; set; } = "90 Days — Commercial warranty on OEM spare parts & workmanship";

    public string BankName { get; set; } = "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)";
    public string BankAccountName { get; set; } = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C";
    public string Iban { get; set; } = "AE48 0260 0000 1234 5678 901";
    public string SwiftCode { get; set; } = "CBDUAE2X";

    public decimal SubtotalAed { get; set; }
    public decimal DiscountAmountAed { get; set; }
    public decimal GrandTotalAed { get; set; }
    public decimal PaidAmountAed { get; set; }
    public decimal BalanceDueAed { get; set; }

    public string PreparedByName { get; set; } = "Accounts & Billing";
    public string PreparedByRole { get; set; } = "Billing Specialist";
    public string ReviewedByName { get; set; } = "Finance Controller";
    public string ReviewedByRole { get; set; } = "Finance Controller";
    public string ApprovedByName { get; set; } = "General Management";
    public string ApprovedByRole { get; set; } = "General Manager";

    public List<InvoicePdfItemViewModel> Items { get; set; } = new();
}
