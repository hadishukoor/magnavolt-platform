namespace Magnavolt.Application.Invoices;

public record InvoicePaymentDto(
    long Id,
    long InvoiceId,
    decimal AmountAed,
    DateTime PaymentDate,
    string PaymentMethod,
    string? PaymentReference,
    string? Notes,
    DateTime CreatedAt
);
