using System.ComponentModel.DataAnnotations;
using Magnavolt.Application.Invoices;

namespace Magnavolt.Application.ServiceRequests;

public record CompleteAndInvoiceServiceRequestDto(
    long? QuotationId = null,

    [Range(0.0, 1000000.0, ErrorMessage = "Labor charge must be non-negative.")]
    decimal LaborCharge = 0.00m,

    [Range(0.0, 1000000.0, ErrorMessage = "Discount amount must be non-negative.")]
    decimal DiscountAmount = 0.00m,

    bool IsVatApplied = false,

    [Range(0.0, 100.0, ErrorMessage = "VAT rate must be between 0 and 100.")]
    decimal? VatRate = null,

    string PaymentTerms = "Immediate Cash",

    CreateInvoicePaymentDto? ImmediatePayment = null,

    [Required(ErrorMessage = "Completion notes / work summary is required.")]
    string CompletionNotes = "",

    string? WarrantyDescription = null,
    int? WarrantyDuration = null,
    string? WarrantyUnit = null
);
