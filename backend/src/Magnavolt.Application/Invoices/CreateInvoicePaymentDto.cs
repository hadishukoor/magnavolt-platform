using System.ComponentModel.DataAnnotations;

namespace Magnavolt.Application.Invoices;

public record CreateInvoicePaymentDto(
    [Range(0.01, 10000000.00, ErrorMessage = "Payment amount must be greater than zero.")]
    decimal Amount,

    DateTime? PaymentDate = null,
    string PaymentMethod = "Bank Transfer",
    string? PaymentReference = null,
    string? Notes = null
);
