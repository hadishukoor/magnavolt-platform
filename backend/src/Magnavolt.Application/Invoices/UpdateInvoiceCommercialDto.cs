namespace Magnavolt.Application.Invoices;

public record UpdateInvoiceCommercialDto(
    IReadOnlyList<InvoiceItemInputDto>? Items = null,
    decimal? DiscountAmount = null,
    bool? IsVatApplied = null,
    decimal? VatRate = null,
    string? PaymentTerms = null,
    DateTime? DueDate = null,
    string? Notes = null,
    int? WarrantyDuration = null,
    string? WarrantyUnit = null,
    string? WarrantyDescription = null,
    string? ScopeSummary = null,
    bool? HasBankOverride = null,
    string? OverrideBankName = null,
    string? OverrideBankAccountName = null,
    string? OverrideIban = null,
    string? OverrideSwiftCode = null,
    long? PreparedByStaffId = null,
    long? ReviewedByStaffId = null,
    long? ApprovedByStaffId = null
);
