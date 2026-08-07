namespace Magnavolt.Application.Invoices;

public record CreateInvoiceDto(
    long QuotationId,
    string? PaymentTerms = "Net 30 Days"
);
