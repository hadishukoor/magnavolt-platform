namespace Magnavolt.Application.Quotations;

public record UpdateQuotationCommercialDto(
    string? PaymentTerms = null,
    int? WarrantyDuration = null,
    string? WarrantyUnit = null,
    string? WarrantyDescription = null,
    string? ScopeSummary = null,
    string? Notes = null,
    long? PreparedByStaffId = null,
    long? ReviewedByStaffId = null,
    long? ApprovedByStaffId = null,
    decimal? DiscountAmountAed = null,
    bool? IsVatApplied = null,
    decimal? VatRate = null,
    IReadOnlyList<CreateQuotationItemDto>? Items = null
);
