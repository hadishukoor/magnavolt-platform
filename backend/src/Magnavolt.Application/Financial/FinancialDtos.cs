using Magnavolt.Core.Enums;

namespace Magnavolt.Application.Financial;

public record FinancialSummaryDto(
    decimal TotalReceivablesAed,
    decimal TotalOverdueAed,
    decimal TotalInvoicedAed,
    decimal TotalCollectedAed,
    int TotalActiveAccounts,
    int OverdueAccountsCount,
    decimal AgingCurrentAed,
    decimal Aging1To30Aed,
    decimal Aging31To60Aed,
    decimal Aging61To90Aed,
    decimal Aging90PlusAed
);

public record CustomerFinancialAccountDto(
    long AccountId,
    string AccountType, // "Company" or "Customer"
    string AccountName,
    string? TradeLicenseNumber,
    string? TrnNumber,
    string? PrimaryContactName,
    string? ContactPhone,
    string? ContactEmail,
    string City,
    string? Address,
    string PaymentTerms,
    decimal TotalInvoicedAed,
    decimal TotalPaidAed,
    decimal CurrentBalanceDueAed,
    decimal OverdueBalanceAed,
    int OpenInvoicesCount,
    int OverdueInvoicesCount,
    DateTime? LastInvoiceDate,
    DateTime? LastPaymentDate,
    string? LastServiceJobReference
);

public record CustomerSoaDto(
    CustomerFinancialAccountDto Account,
    DateTime StatementFromDate,
    DateTime StatementToDate,
    decimal OpeningBalanceAed,
    decimal TotalPeriodDebitsAed,
    decimal TotalPeriodCreditsAed,
    decimal ClosingBalanceAed,
    List<SoaTransactionDto> PeriodTransactions,
    AgingSummaryDto AgingSummary,
    DateTime GeneratedAt,
    string GeneratedByName
);

public record SoaTransactionDto(
    long Id,
    DateTime TransactionDate,
    FinancialTransactionType TransactionType,
    string TransactionTypeLabel,
    string ReferenceNumber,
    string Description,
    string? JobReference,
    string? QuotationReference,
    string? EquipmentSummary,
    string? PaymentMethod,
    decimal? DebitAmountAed,
    decimal? CreditAmountAed,
    decimal RunningBalanceAed,
    string Status,
    DateTime? DueDate,
    int DaysOverdue,
    long SourceDocumentId,
    string? CreatedByName
);

public record AgingSummaryDto(
    decimal CurrentAed,
    decimal Days1To30Aed,
    decimal Days31To60Aed,
    decimal Days61To90Aed,
    decimal Days90PlusAed,
    decimal TotalOutstandingAed
);

public record OutstandingInvoiceReportItemDto(
    long InvoiceId,
    string InvoiceNumber,
    DateTime IssuedAt,
    DateTime DueDate,
    int DaysOverdue,
    string Status,
    string? JobReference,
    string? ScopeSummary,
    decimal SubtotalAed,
    decimal VatAmountAed,
    decimal GrandTotalAed,
    decimal AmountPaidAed,
    decimal BalanceDueAed
);

public record PaymentHistoryReportItemDto(
    long PaymentId,
    string ReceiptOrReference,
    DateTime PaymentDate,
    string PaymentMethod,
    string? PaymentReference,
    string? InvoiceNumber,
    string? JobReference,
    decimal AmountAed,
    string? Notes
);

public record WorkHistoryReportItemDto(
    long ServiceRequestId,
    string JobReference,
    DateTime ServiceDate,
    string ServiceType,
    string Status,
    string? EquipmentSummary,
    string? ProblemDescription,
    string? TechnicianName,
    string? InvoiceNumber,
    decimal? InvoicedAmountAed,
    string? InvoiceStatus
);
