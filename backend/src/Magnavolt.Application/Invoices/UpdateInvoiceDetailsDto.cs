namespace Magnavolt.Application.Invoices;

public record UpdateInvoiceDetailsDto(
    DateTime? DueDate,
    string? PaymentTerms,
    bool? HasBankOverride,
    string? OverrideBankName,
    string? OverrideBankAccountName,
    string? OverrideIban,
    string? OverrideSwiftCode,
    string? Notes,
    long? PreparedByStaffId,
    long? ReviewedByStaffId,
    long? ApprovedByStaffId
);
