using Magnavolt.Core.Enums;

namespace Magnavolt.Application.Quotations;

public record QuotationDto(
    long Id,
    string QuotationNumber,
    int RevisionNumber,
    long? ParentQuotationId,
    long ServiceRequestId,
    long CustomerId,
    string CustomerName,
    long? CompanyId,
    string? CompanyName,
    decimal SubtotalAed,
    decimal DiscountAmountAed,
    decimal TotalAmountAed,
    QuotationStatus Status,
    DateTime ValidUntil,
    string PaymentTerms,
    int WarrantyDuration,
    string WarrantyUnit,
    string WarrantyDescription,
    string ScopeSummary,
    string LeadEngineerName,
    long? PreparedByStaffId,
    string PreparedByStaffName,
    string PreparedByStaffRole,
    long? ReviewedByStaffId,
    string ReviewedByStaffName,
    string ReviewedByStaffRole,
    long? ApprovedByStaffId,
    string ApprovedByStaffName,
    string ApprovedByStaffRole,
    string? Notes,
    IReadOnlyList<QuotationItemDto> Items,
    DateTime CreatedAt,
    DateTime UpdatedAt
);
