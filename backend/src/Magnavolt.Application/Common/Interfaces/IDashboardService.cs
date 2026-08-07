using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Dashboard;

namespace Magnavolt.Application.Common.Interfaces;

public interface IDashboardService
{
    Task<Result<DashboardSummaryDto>> GetSummaryAsync(DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<LowStockAlertDto>>> GetLowStockAlertsAsync(CancellationToken cancellationToken = default);
    Task<Result<IReadOnlyList<RecentActivityDto>>> GetRecentActivityAsync(int limit = 10, CancellationToken cancellationToken = default);
}
