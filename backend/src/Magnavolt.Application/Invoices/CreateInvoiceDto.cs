namespace Magnavolt.Application.Invoices;

public record CreateInvoiceDto(
    long QuotationId,
    string? PaymentTerms = null,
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
