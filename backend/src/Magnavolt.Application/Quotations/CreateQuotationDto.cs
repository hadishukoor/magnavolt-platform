namespace Magnavolt.Application.Quotations;

public record CreateQuotationDto(
    long ServiceRequestId,
    decimal DiscountAmountAed,
    int ValidityDays,
    string? Notes,
    IReadOnlyList<CreateQuotationItemDto> Items
);
