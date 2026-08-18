namespace Magnavolt.Application.QuickFix;

public record QuickFixPaymentInputDto(
    decimal Amount,
    string PaymentMethod = "Cash",
    string? PaymentReference = null,
    string? Notes = null
);
