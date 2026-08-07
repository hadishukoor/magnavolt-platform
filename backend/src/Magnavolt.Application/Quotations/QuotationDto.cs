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
    decimal VatAmountAed,
    decimal DiscountAmountAed,
    decimal TotalAmountAed,
    QuotationStatus Status,
    DateTime ValidUntil,
    string? Notes,
    IReadOnlyList<QuotationItemDto> Items,
    DateTime CreatedAt,
    DateTime UpdatedAt
);
