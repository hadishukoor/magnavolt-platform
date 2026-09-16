using Magnavolt.Application.Quotations;

namespace Magnavolt.Application.Invoices;

public record CreateCommercialInvoiceDto(
    long? CustomerId = null,
    string? CustomerName = null,
    string? CompanyName = null,
    string? CustomerPhone = null,
    string? CustomerEmail = null,
    string? CustomerTrn = null,
    string? ServiceAddress = null,
    string? ProjectName = null,
    string? CustomerReference = null,
    string? AttentionTo = null,
    string? PaymentTerms = null,
    DateTime? DueDate = null,
    DateTime? InvoiceDate = null,
    decimal DiscountAmountAed = 0.00m,
    decimal AdditionalChargesAed = 0.00m,
    string? AdditionalChargesDescription = null,
    bool IsVatApplied = false,
    decimal? VatRate = null,
    string? Notes = null,
    long? PreparedByStaffId = null,
    long? ReviewedByStaffId = null,
    long? ApprovedByStaffId = null,
    bool? HasBankOverride = null,
    string? OverrideBankName = null,
    string? OverrideBankAccountName = null,
    string? OverrideIban = null,
    string? OverrideSwiftCode = null,
    IReadOnlyList<CommercialQuotationItemInputDto>? Items = null
);
