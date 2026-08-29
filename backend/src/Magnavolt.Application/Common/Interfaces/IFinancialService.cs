using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Financial;

namespace Magnavolt.Application.Common.Interfaces;

public interface IFinancialService
{
    Task<Result<FinancialSummaryDto>> GetExecutiveSummaryAsync(DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default);
    Task<Result<List<CustomerFinancialAccountDto>>> GetAllAccountsAsync(string? search = null, bool overdueOnly = false, bool balanceOnly = false, CancellationToken cancellationToken = default);
    Task<Result<CustomerFinancialAccountDto>> GetAccountByIdAsync(long accountId, string accountType = "Company", CancellationToken cancellationToken = default);
    Task<Result<CustomerSoaDto>> GetCustomerSoaAsync(long accountId, string accountType = "Company", DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default);
    Task<Result<List<OutstandingInvoiceReportItemDto>>> GetOutstandingInvoicesAsync(long accountId, string accountType = "Company", CancellationToken cancellationToken = default);
    Task<Result<List<PaymentHistoryReportItemDto>>> GetPaymentHistoryAsync(long accountId, string accountType = "Company", DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default);
    Task<Result<List<WorkHistoryReportItemDto>>> GetWorkHistoryAsync(long accountId, string accountType = "Company", DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default);
}
