using Magnavolt.Core.Enums;

namespace Magnavolt.Application.Invoices;

public record InvoiceDto(
    long Id,
    string InvoiceNumber,
    long QuotationId,
    string QuotationNumber,
    long ServiceRequestId,
    long CustomerId,
    string CustomerName,
    long? CompanyId,
    string? CompanyName,
    InvoiceStatus Status,
    string PaymentTerms,
    decimal SubtotalAed,
    decimal TotalAmountAed,
    DateTime IssuedAt,
    IReadOnlyList<InvoiceItemDto> Items,
    DateTime CreatedAt
);
