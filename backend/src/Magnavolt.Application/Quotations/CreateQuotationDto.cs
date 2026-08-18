namespace Magnavolt.Application.Quotations;

public record CreateQuotationDto(
    long ServiceRequestId,
    decimal DiscountAmountAed,
    int ValidityDays,
    string? Notes,
    IReadOnlyList<CreateQuotationItemDto> Items,
    bool IsVatApplied = false,
    decimal? VatRate = null,
    string? PaymentTerms = null,
    int? WarrantyDuration = null,
    string? WarrantyUnit = null,
    string? WarrantyDescription = null,
    string? ScopeSummary = null,
    long? PreparedByStaffId = null,
    long? ReviewedByStaffId = null,
    long? ApprovedByStaffId = null
);
