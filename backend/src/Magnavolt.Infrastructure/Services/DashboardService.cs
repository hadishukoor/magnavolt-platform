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

        // 3. Service Invoices & Financial Overview
        var invQuery = _dbContext.Invoices.AsNoTracking();
        if (from.HasValue) invQuery = invQuery.Where(i => i.IssuedAt >= from.Value);
        if (to.HasValue) invQuery = invQuery.Where(i => i.IssuedAt <= to.Value);

        var totalInvoices = await invQuery.CountAsync(cancellationToken);
        var paidInvoicesCount = await invQuery.CountAsync(i => i.Status == InvoiceStatus.Paid, cancellationToken);
        var partiallyPaidInvoicesCount = await invQuery.CountAsync(i => i.Status == InvoiceStatus.PartiallyPaid, cancellationToken);
        var unpaidInvoicesCount = await invQuery.CountAsync(i => i.Status == InvoiceStatus.Issued || i.Status == InvoiceStatus.Overdue, cancellationToken);

        var totalInvoiced = await invQuery.SumAsync(i => (decimal?)i.GrandTotal, cancellationToken) ?? 0.00m;
        var totalReceived = await _dbContext.InvoicePayments.AsNoTracking().SumAsync(p => (decimal?)p.Amount, cancellationToken) ?? 0.00m;
        var totalOutstanding = await invQuery.SumAsync(i => (decimal?)i.BalanceDue, cancellationToken) ?? 0.00m;

        // 4. Spare Parts Orders Financial Overview (excluding Cancelled orders from receivables)
        var spoQuery = _dbContext.SparePartsOrders.AsNoTracking();
        if (from.HasValue) spoQuery = spoQuery.Where(o => o.CreatedAt >= from.Value);
        if (to.HasValue) spoQuery = spoQuery.Where(o => o.CreatedAt <= to.Value);

        var validSpoQuery = spoQuery.Where(o => o.Status != SparePartsOrderStatus.Cancelled);

        var totalSparePartsOrders = await spoQuery.CountAsync(cancellationToken);
        var paidPartsOrdersCount = await spoQuery.CountAsync(o => o.PaymentStatus == SparePartsPaymentStatus.Paid, cancellationToken);
        var partiallyPaidPartsOrdersCount = await spoQuery.CountAsync(o => o.PaymentStatus == SparePartsPaymentStatus.PartiallyPaid, cancellationToken);
        var unpaidPartsOrdersCount = await spoQuery.CountAsync(o => o.PaymentStatus == SparePartsPaymentStatus.Pending, cancellationToken);

        var totalPartsOrdered = await validSpoQuery.SumAsync(o => (decimal?)o.TotalAmount, cancellationToken) ?? 0.00m;
        var totalPartsReceived = await _dbContext.SparePartsOrderPayments.AsNoTracking().SumAsync(p => (decimal?)p.Amount, cancellationToken) ?? 0.00m;
        var totalPartsOutstanding = await validSpoQuery.SumAsync(o => (decimal?)o.BalanceDue, cancellationToken) ?? 0.00m;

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

            TotalInvoices = totalInvoices,
            PaidInvoicesCount = paidInvoicesCount,
            PartiallyPaidInvoicesCount = partiallyPaidInvoicesCount,
            UnpaidInvoicesCount = unpaidInvoicesCount,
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

        if (logs.Count == 0)
        {
            var dtosList = new List<RecentActivityDto>();

            var srs = await _dbContext.ServiceRequests
                .AsNoTracking()
                .Include(s => s.Customer)
                .OrderByDescending(s => s.CreatedAt)
                .Take(10)
                .ToListAsync(cancellationToken);

            foreach (var s in srs)
            {
                dtosList.Add(new RecentActivityDto
                {
                    Id = s.Id * 100 + 1,
                    EntityName = "ServiceRequest",
                    EntityId = s.Id,
                    ActionText = $"Created service request ticket {s.ReferenceCode} for customer '{s.Customer?.FirstName} {s.Customer?.LastName}' ({s.Priority} Priority)",
                    PerformedByUsername = "admin",
                    PerformedByRole = "System Admin",
                    CreatedAt = s.CreatedAt
                });
            }

            var qts = await _dbContext.Quotations
                .AsNoTracking()
                .OrderByDescending(q => q.CreatedAt)
                .Take(10)
                .ToListAsync(cancellationToken);

            foreach (var q in qts)
            {
                dtosList.Add(new RecentActivityDto
                {
                    Id = q.Id * 100 + 2,
                    EntityName = "Quotation",
                    EntityId = q.Id,
                    ActionText = $"Issued commercial quotation {q.QuotationNumber} for AED {q.GrandTotal:N2} [{q.Status}]",
                    PerformedByUsername = "admin",
                    PerformedByRole = "System Admin",
                    CreatedAt = q.CreatedAt
                });
            }

            var invs = await _dbContext.Invoices
                .AsNoTracking()
                .OrderByDescending(i => i.IssuedAt)
                .Take(10)
                .ToListAsync(cancellationToken);

            foreach (var inv in invs)
            {
                dtosList.Add(new RecentActivityDto
                {
                    Id = inv.Id * 100 + 3,
                    EntityName = "Invoice",
                    EntityId = inv.Id,
                    ActionText = $"Generated immutable billing invoice {inv.InvoiceNumber} for AED {inv.GrandTotal:N2} [{inv.Status}]",
                    PerformedByUsername = "admin",
                    PerformedByRole = "System Admin",
                    CreatedAt = inv.IssuedAt
                });
            }

            return Result.Success<IReadOnlyList<RecentActivityDto>>(
                dtosList.OrderByDescending(d => d.CreatedAt).Take(maxLimit).ToList()
            );
        }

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
