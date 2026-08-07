using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Dashboard;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class DashboardService : IDashboardService
{
    private readonly MagnavoltDbContext _dbContext;

    public DashboardService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<DashboardSummaryDto>> GetSummaryAsync(DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default)
    {
        // 1. Service Requests Metrics
        var srQuery = _dbContext.ServiceRequests.AsNoTracking();
        if (from.HasValue) srQuery = srQuery.Where(s => s.CreatedAt >= from.Value);
        if (to.HasValue) srQuery = srQuery.Where(s => s.CreatedAt <= to.Value);

        var totalServiceRequests = await srQuery.CountAsync(cancellationToken);
        var completedServiceRequests = await srQuery.CountAsync(s => s.Status == ServiceRequestStatus.Completed, cancellationToken);
        var openServiceRequests = totalServiceRequests - completedServiceRequests;

        // 2. Quotations Metrics
        var qQuery = _dbContext.Quotations.AsNoTracking();
        if (from.HasValue) qQuery = qQuery.Where(q => q.CreatedAt >= from.Value);
        if (to.HasValue) qQuery = qQuery.Where(q => q.CreatedAt <= to.Value);

        var totalQuotations = await qQuery.CountAsync(cancellationToken);
        var approvedQuotations = await qQuery.CountAsync(q => q.Status == QuotationStatus.Approved, cancellationToken);
        var pendingQuotations = await qQuery.CountAsync(q => q.Status == QuotationStatus.Draft || q.Status == QuotationStatus.Sent, cancellationToken);

        // 3. Invoices & Financial Metrics
        var invQuery = _dbContext.Invoices.AsNoTracking();
        if (from.HasValue) invQuery = invQuery.Where(i => i.IssuedAt >= from.Value);
        if (to.HasValue) invQuery = invQuery.Where(i => i.IssuedAt <= to.Value);

        var totalInvoices = await invQuery.CountAsync(cancellationToken);
        var paidInvoices = await invQuery.CountAsync(i => i.Status == InvoiceStatus.Paid, cancellationToken);
        var outstandingInvoices = await invQuery.CountAsync(i => i.Status == InvoiceStatus.Issued || i.Status == InvoiceStatus.Overdue, cancellationToken);

        var totalRevenuePaid = await invQuery
            .Where(i => i.Status == InvoiceStatus.Paid)
            .SumAsync(i => (decimal?)i.GrandTotal, cancellationToken) ?? 0.00m;

        var totalOutstanding = await invQuery
            .Where(i => i.Status == InvoiceStatus.Issued || i.Status == InvoiceStatus.Overdue)
            .SumAsync(i => (decimal?)i.GrandTotal, cancellationToken) ?? 0.00m;

        // 4. Inventory & Staff Metrics
        var totalSpareParts = await _dbContext.Parts.AsNoTracking().CountAsync(p => p.IsActive, cancellationToken);
        var lowStockSpareParts = await _dbContext.Parts.AsNoTracking().CountAsync(p => p.IsActive && (p.StockQuantity <= p.MinimumStockQuantity || p.StockStatus == PartStockStatus.OutOfStock), cancellationToken);
        var activeStaff = await _dbContext.StaffMembers.AsNoTracking().CountAsync(s => s.IsActive, cancellationToken);

        return Result.Success(new DashboardSummaryDto
        {
            TotalServiceRequests = totalServiceRequests,
            OpenServiceRequests = openServiceRequests,
            CompletedServiceRequests = completedServiceRequests,
            TotalQuotations = totalQuotations,
            PendingQuotations = pendingQuotations,
            ApprovedQuotations = approvedQuotations,
            TotalInvoices = totalInvoices,
            PaidInvoices = paidInvoices,
            OutstandingInvoices = outstandingInvoices,
            TotalRevenuePaidAed = totalRevenuePaid,
            TotalOutstandingAed = totalOutstanding,
            TotalSpareParts = totalSpareParts,
            LowStockSpareParts = lowStockSpareParts,
            ActiveStaff = activeStaff
        });
    }

    public async Task<Result<IReadOnlyList<LowStockAlertDto>>> GetLowStockAlertsAsync(CancellationToken cancellationToken = default)
    {
        var lowStockParts = await _dbContext.Parts
            .AsNoTracking()
            .Where(p => p.IsActive && (p.StockQuantity <= p.MinimumStockQuantity || p.StockStatus == PartStockStatus.OutOfStock))
            .OrderBy(p => p.StockQuantity)
            .ThenBy(p => p.PartName)
            .ToListAsync(cancellationToken);

        var dtos = lowStockParts.Select(p =>
        {
            var targetStock = Math.Max(p.MinimumStockQuantity * 2, 10);
            var reorderQty = Math.Max(targetStock - p.StockQuantity, 0);

            return new LowStockAlertDto
            {
                PartId = p.Id,
                PartNumber = p.PartNumber,
                PartName = p.PartName,
                Category = p.Category,
                CurrentStock = p.StockQuantity,
                MinimumStock = p.MinimumStockQuantity,
                StockStatus = p.StockQuantity > 0 ? "LowStock" : "OutOfStock",
                SuggestedReorderQuantity = reorderQty
            };
        }).ToList();

        return Result.Success<IReadOnlyList<LowStockAlertDto>>(dtos);
    }

    public async Task<Result<IReadOnlyList<RecentActivityDto>>> GetRecentActivityAsync(int limit = 10, CancellationToken cancellationToken = default)
    {
        var maxLimit = Math.Clamp(limit, 1, 50);

        var logs = await _dbContext.AuditLogs
            .AsNoTracking()
            .OrderByDescending(a => a.CreatedAt)
            .Take(maxLimit)
            .ToListAsync(cancellationToken);

        var dtos = logs.Select(a => new RecentActivityDto
        {
            Id = a.Id,
            EntityName = a.EntityName,
            EntityId = a.EntityId,
            ActionText = a.Action,
            CreatedAt = a.CreatedAt
        }).ToList();

        return Result.Success<IReadOnlyList<RecentActivityDto>>(dtos);
    }
}
