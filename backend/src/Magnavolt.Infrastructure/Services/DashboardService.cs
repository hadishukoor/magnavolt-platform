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

        // 2. Quotations Metrics (Pipeline proposals — strictly excluded from financial revenue totals)
        var qQuery = _dbContext.Quotations.AsNoTracking();
        if (from.HasValue) qQuery = qQuery.Where(q => q.CreatedAt >= from.Value);
        if (to.HasValue) qQuery = qQuery.Where(q => q.CreatedAt <= to.Value);

        var totalQuotations = await qQuery.CountAsync(cancellationToken);
        var approvedQuotations = await qQuery.CountAsync(q => q.Status == QuotationStatus.Approved, cancellationToken);
        var pendingQuotations = await qQuery.CountAsync(q => q.Status == QuotationStatus.Draft || q.Status == QuotationStatus.Sent || q.Status == QuotationStatus.Revised, cancellationToken);
        var rejectedQuotations = await qQuery.CountAsync(q => q.Status == QuotationStatus.Rejected, cancellationToken);

        // 3. Service Invoices & Financial Overview
        // Rule: Invoiced revenue represents valid, finalized/issued invoices according to approved commercial rules.
        // DRAFT invoices (unfinalized proposals) and CANCELLED invoices MUST NOT contribute to invoiced revenue or receivables.
        var baseInvQuery = _dbContext.Invoices.AsNoTracking();
        if (from.HasValue) baseInvQuery = baseInvQuery.Where(i => i.IssuedAt >= from.Value);
        if (to.HasValue) baseInvQuery = baseInvQuery.Where(i => i.IssuedAt <= to.Value);

        // Filter valid qualifying invoices (exclude Draft and Cancelled)
        var validInvQuery = baseInvQuery.Where(i => i.Status != InvoiceStatus.Draft && i.Status != InvoiceStatus.Cancelled);

        var totalInvoices = await validInvQuery.CountAsync(cancellationToken);
        var paidInvoicesCount = await validInvQuery.CountAsync(i => i.Status == InvoiceStatus.Paid, cancellationToken);
        var partiallyPaidInvoicesCount = await validInvQuery.CountAsync(i => i.Status == InvoiceStatus.PartiallyPaid, cancellationToken);
        var unpaidInvoicesCount = await validInvQuery.CountAsync(i => i.Status == InvoiceStatus.Issued || i.Status == InvoiceStatus.Overdue, cancellationToken);
        var draftInvoicesCount = await baseInvQuery.CountAsync(i => i.Status == InvoiceStatus.Draft, cancellationToken);

        var totalInvoiced = await validInvQuery.SumAsync(i => (decimal?)i.GrandTotal, cancellationToken) ?? 0.00m;
        var totalOutstanding = await validInvQuery.SumAsync(i => (decimal?)i.BalanceDue, cancellationToken) ?? 0.00m;

        // Service Collections: Sum actual recorded payments on non-cancelled invoices
        var payQuery = _dbContext.InvoicePayments.AsNoTracking()
            .Where(p => p.Invoice != null && p.Invoice.Status != InvoiceStatus.Cancelled);
        if (from.HasValue) payQuery = payQuery.Where(p => p.PaymentDate >= from.Value);
        if (to.HasValue) payQuery = payQuery.Where(p => p.PaymentDate <= to.Value);

        var totalReceived = await payQuery.SumAsync(p => (decimal?)p.Amount, cancellationToken) ?? 0.00m;

        // 4. Spare Parts Orders Financial Overview (excluding Cancelled orders)
        var spoQuery = _dbContext.SparePartsOrders.AsNoTracking();
        if (from.HasValue) spoQuery = spoQuery.Where(o => o.CreatedAt >= from.Value);
        if (to.HasValue) spoQuery = spoQuery.Where(o => o.CreatedAt <= to.Value);

        var validSpoQuery = spoQuery.Where(o => o.Status != SparePartsOrderStatus.Cancelled);

        var totalSparePartsOrders = await validSpoQuery.CountAsync(cancellationToken);
        var paidPartsOrdersCount = await validSpoQuery.CountAsync(o => o.PaymentStatus == SparePartsPaymentStatus.Paid, cancellationToken);
        var partiallyPaidPartsOrdersCount = await validSpoQuery.CountAsync(o => o.PaymentStatus == SparePartsPaymentStatus.PartiallyPaid, cancellationToken);
        var unpaidPartsOrdersCount = await validSpoQuery.CountAsync(o => o.PaymentStatus == SparePartsPaymentStatus.Pending, cancellationToken);

        var totalPartsOrdered = await validSpoQuery.SumAsync(o => (decimal?)o.TotalAmount, cancellationToken) ?? 0.00m;
        var totalPartsOutstanding = await validSpoQuery.SumAsync(o => (decimal?)o.BalanceDue, cancellationToken) ?? 0.00m;

        // Spare Parts Collections: Sum actual recorded payments on non-cancelled orders
        var spoPayQuery = _dbContext.SparePartsOrderPayments.AsNoTracking()
            .Where(p => p.Order != null && p.Order.Status != SparePartsOrderStatus.Cancelled);
        if (from.HasValue) spoPayQuery = spoPayQuery.Where(p => p.PaymentDate >= from.Value);
        if (to.HasValue) spoPayQuery = spoPayQuery.Where(p => p.PaymentDate <= to.Value);

        var totalPartsReceived = await spoPayQuery.SumAsync(p => (decimal?)p.Amount, cancellationToken) ?? 0.00m;

        // 5. Inventory & Staff Metrics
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
            RejectedQuotations = rejectedQuotations,

            TotalInvoices = totalInvoices,
            PaidInvoicesCount = paidInvoicesCount,
            PartiallyPaidInvoicesCount = partiallyPaidInvoicesCount,
            UnpaidInvoicesCount = unpaidInvoicesCount,
            DraftInvoicesCount = draftInvoicesCount,
            TotalInvoicedAed = totalInvoiced,
            TotalReceivedAed = totalReceived,
            TotalOutstandingAed = totalOutstanding,

            TotalSparePartsOrders = totalSparePartsOrders,
            PaidPartsOrdersCount = paidPartsOrdersCount,
            PartiallyPaidPartsOrdersCount = partiallyPaidPartsOrdersCount,
            UnpaidPartsOrdersCount = unpaidPartsOrdersCount,
            TotalPartsOrderedAed = totalPartsOrdered,
            TotalPartsReceivedAed = totalPartsReceived,
            TotalPartsOutstandingAed = totalPartsOutstanding,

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
            .Include(a => a.PerformedByUser)
            .OrderByDescending(a => a.CreatedAt)
            .Take(maxLimit)
            .ToListAsync(cancellationToken);

        var dtos = logs.Select(a => new RecentActivityDto
        {
            Id = a.Id,
            EntityName = a.EntityName,
            EntityId = a.EntityId,
            ActionText = a.Action,
            PerformedByUsername = a.PerformedByUser?.Username ?? "admin",
            PerformedByRole = a.PerformedByUser?.Role ?? "System Admin",
            CreatedAt = a.CreatedAt
        }).ToList();

        return Result.Success<IReadOnlyList<RecentActivityDto>>(dtos);
    }
}
