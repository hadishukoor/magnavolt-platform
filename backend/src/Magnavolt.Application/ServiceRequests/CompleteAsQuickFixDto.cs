using System.Collections.Generic;
using Magnavolt.Application.QuickFix;

namespace Magnavolt.Application.ServiceRequests;

public record CompleteAsQuickFixDto(
    string ScopeOfWork,
    decimal LaborCharge = 0.00m,
    IReadOnlyList<QuickFixPartItemDto>? Parts = null,
    decimal DiscountAmount = 0.00m,
    bool IsVatApplied = false,
    decimal? VatRate = null,
    string PaymentTerms = "Immediate Payment",
    QuickFixPaymentInputDto? ImmediatePayment = null,
    string? Notes = null
);
