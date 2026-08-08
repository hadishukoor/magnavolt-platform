namespace Magnavolt.Application.Quotations;

public record UpdateQuotationCommercialDto(
    string? PaymentTerms,
    int? WarrantyDuration,
    string? WarrantyUnit,
    string? WarrantyDescription,
    string? ScopeSummary,
    string? Notes,
    long? PreparedByStaffId,
    long? ReviewedByStaffId,
    long? ApprovedByStaffId
);
