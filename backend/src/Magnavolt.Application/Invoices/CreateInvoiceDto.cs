namespace Magnavolt.Application.Invoices;

public record CreateInvoiceDto(
    long QuotationId,
    string? PaymentTerms = "Net 30 Days",
    DateTime? DueDate = null,
    bool? HasBankOverride = null,
    string? OverrideBankName = null,
    string? OverrideBankAccountName = null,
    string? OverrideIban = null,
    string? OverrideSwiftCode = null,
    long? PreparedByStaffId = null,
    long? ReviewedByStaffId = null,
    long? ApprovedByStaffId = null
);
