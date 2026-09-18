using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Financial;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class FinancialService : IFinancialService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;

    public FinancialService(
        MagnavoltDbContext dbContext,
        ICurrentUserService currentUserService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
    }

    public async Task<Result<FinancialSummaryDto>> GetExecutiveSummaryAsync(DateTime? from = null, DateTime? to = null, CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var startOfFrom = from.HasValue ? from.Value.Date : (DateTime?)null;
        var endOfTo = to.HasValue ? to.Value.Date.AddDays(1).AddTicks(-1) : (DateTime?)null;

        // 1. Invoices Base Query (exclude Draft and Cancelled)
        var validInvQuery = _dbContext.Invoices.AsNoTracking()
            .Where(i => i.Status != InvoiceStatus.Draft && i.Status != InvoiceStatus.Cancelled);

        if (startOfFrom.HasValue) validInvQuery = validInvQuery.Where(i => i.IssuedAt >= startOfFrom.Value);
        if (endOfTo.HasValue) validInvQuery = validInvQuery.Where(i => i.IssuedAt <= endOfTo.Value);

        var totalInvoiced = await validInvQuery.SumAsync(i => (decimal?)i.GrandTotal, cancellationToken) ?? 0.00m;
        var totalOutstanding = await _dbContext.Invoices.AsNoTracking()
            .Where(i => i.Status != InvoiceStatus.Draft && i.Status != InvoiceStatus.Cancelled && i.BalanceDue > 0)
            .SumAsync(i => (decimal?)i.BalanceDue, cancellationToken) ?? 0.00m;

        // 2. Payments (on active invoices)
        var payQuery = _dbContext.InvoicePayments.AsNoTracking()
            .Where(p => p.Invoice != null && p.Invoice.Status != InvoiceStatus.Cancelled);

        if (startOfFrom.HasValue) payQuery = payQuery.Where(p => p.PaymentDate >= startOfFrom.Value);
        if (endOfTo.HasValue) payQuery = payQuery.Where(p => p.PaymentDate <= endOfTo.Value);

        var totalCollected = await payQuery.SumAsync(p => (decimal?)p.Amount, cancellationToken) ?? 0.00m;

        // 3. Active Aging Calculations on all open receivables
        var openInvoices = await _dbContext.Invoices.AsNoTracking()
            .Where(i => i.Status != InvoiceStatus.Draft && i.Status != InvoiceStatus.Cancelled && i.BalanceDue > 0)
            .Select(i => new { i.DueDate, i.BalanceDue })
            .ToListAsync(cancellationToken);

        decimal currentAed = 0m;
        decimal d1To30 = 0m;
        decimal d31To60 = 0m;
        decimal d61To90 = 0m;
        decimal d90Plus = 0m;
        decimal totalOverdue = 0m;

        foreach (var inv in openInvoices)
        {
            if (now <= inv.DueDate)
            {
                currentAed += inv.BalanceDue;
            }
            else
            {
                totalOverdue += inv.BalanceDue;
                var daysOverdue = (now - inv.DueDate).Days;
                if (daysOverdue <= 30) d1To30 += inv.BalanceDue;
                else if (daysOverdue <= 60) d31To60 += inv.BalanceDue;
                else if (daysOverdue <= 90) d61To90 += inv.BalanceDue;
                else d90Plus += inv.BalanceDue;
            }
        }

        // Active Accounts Counts
        var totalCompanies = await _dbContext.Companies.AsNoTracking().CountAsync(c => c.Id != 1 && !c.IsArchived, cancellationToken);
        var totalDirectCustomers = await _dbContext.Customers.AsNoTracking().CountAsync(cu => cu.CompanyId == null && !cu.IsArchived, cancellationToken);
        var totalActiveAccounts = totalCompanies + totalDirectCustomers;

        var overdueInvoicesDistinctAccounts = await _dbContext.Invoices.AsNoTracking()
            .Where(i => i.Status != InvoiceStatus.Draft && i.Status != InvoiceStatus.Cancelled && i.BalanceDue > 0 && i.DueDate < now)
            .Select(i => i.CompanyId ?? (i.CustomerId ?? (i.ServiceRequest != null ? i.ServiceRequest.CustomerId : null)))
            .Distinct()
            .CountAsync(cancellationToken);

        return Result.Success(new FinancialSummaryDto(
            totalOutstanding,
            totalOverdue,
            totalInvoiced,
            totalCollected,
            totalActiveAccounts,
            overdueInvoicesDistinctAccounts,
            currentAed,
            d1To30,
            d31To60,
            d61To90,
            d90Plus
        ));
    }

    public async Task<Result<List<CustomerFinancialAccountDto>>> GetAllAccountsAsync(
        string? search = null, 
        bool overdueOnly = false, 
        bool balanceOnly = false, 
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var resultList = new List<CustomerFinancialAccountDto>();

        // 1. Query Corporate Companies (Id != 1)
        var companyQuery = _dbContext.Companies
            .AsNoTracking()
            .Include(c => c.Customers)
            .Where(c => c.Id != 1 && !c.IsArchived);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            companyQuery = companyQuery.Where(c =>
                c.CompanyName.ToLower().Contains(term) ||
                (c.TradeLicenseNumber != null && c.TradeLicenseNumber.ToLower().Contains(term)) ||
                (c.TrnNumber != null && c.TrnNumber.ToLower().Contains(term)) ||
                (c.ContactPhone != null && c.ContactPhone.ToLower().Contains(term)) ||
                (c.City != null && c.City.ToLower().Contains(term)) ||
                c.Customers.Any(cu => (cu.FirstName + " " + cu.LastName).ToLower().Contains(term))
            );
        }

        var companies = await companyQuery.ToListAsync(cancellationToken);

        // 2. Query Direct Standalone Customers (CompanyId == null)
        var standaloneCustomerQuery = _dbContext.Customers
            .AsNoTracking()
            .Include(cu => cu.Locations)
            .Where(cu => cu.CompanyId == null && !cu.IsArchived);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            standaloneCustomerQuery = standaloneCustomerQuery.Where(cu =>
                (cu.FirstName + " " + cu.LastName).ToLower().Contains(term) ||
                cu.Phone.ToLower().Contains(term) ||
                cu.Email.ToLower().Contains(term)
            );
        }

        var standaloneCustomers = await standaloneCustomerQuery.ToListAsync(cancellationToken);

        // Fetch Invoices & Payments filtered strictly to the retrieved companies and customers (avoid unbounded table scan)
        var compIds = companies.Select(c => c.Id).ToList();
        var allCompCustIds = companies.SelectMany(c => c.Customers.Select(cu => cu.Id)).ToList();
        var standaloneCustIds = standaloneCustomers.Select(cu => cu.Id).ToList();
        var allRelevantCustIds = allCompCustIds.Concat(standaloneCustIds).Distinct().ToList();

        var relevantInvoices = await _dbContext.Invoices.AsNoTracking()
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
            .Include(i => i.Payments)
            .Where(i => i.Status != InvoiceStatus.Draft && i.Status != InvoiceStatus.Cancelled)
            .Where(i => (i.CompanyId.HasValue && compIds.Contains(i.CompanyId.Value)) ||
                        (i.CustomerId.HasValue && allRelevantCustIds.Contains(i.CustomerId.Value)) ||
                        (i.ServiceRequest != null && i.ServiceRequest.CustomerId.HasValue && allRelevantCustIds.Contains(i.ServiceRequest.CustomerId.Value)))
            .ToListAsync(cancellationToken);

        var relevantServiceRequests = await _dbContext.ServiceRequests.AsNoTracking()
            .Where(s => (s.CustomerId.HasValue && allRelevantCustIds.Contains(s.CustomerId.Value)) ||
                        (s.Customer != null && s.Customer.CompanyId.HasValue && compIds.Contains(s.Customer.CompanyId.Value)))
            .Select(s => new {
                s.Id,
                s.CustomerId,
                CompanyId = s.Customer != null ? s.Customer.CompanyId : null,
                s.ReferenceCode,
                s.CreatedAt
            })
            .ToListAsync(cancellationToken);

        foreach (var comp in companies)
        {
            var compCustIds = comp.Customers.Select(c => c.Id).ToHashSet();

            // Match invoices belonging to this company
            var compInvoices = relevantInvoices.Where(i => 
                i.CompanyId == comp.Id || 
                (i.CustomerId.HasValue && compCustIds.Contains(i.CustomerId.Value)) ||
                (i.ServiceRequest?.Customer?.CompanyId == comp.Id) ||
                (i.ServiceRequest?.CustomerId.HasValue == true && compCustIds.Contains(i.ServiceRequest.CustomerId.Value))
            ).ToList();

            var totalInvoiced = compInvoices.Sum(i => i.GrandTotal);
            var totalPaid = compInvoices.SelectMany(i => i.Payments).Sum(p => p.Amount);
            var currentBalanceDue = compInvoices.Sum(i => i.BalanceDue);

            var overdueInvoices = compInvoices.Where(i => i.BalanceDue > 0 && i.DueDate < now).ToList();
            var overdueBalance = overdueInvoices.Sum(i => i.BalanceDue);

            if (balanceOnly && currentBalanceDue <= 0) continue;
            if (overdueOnly && overdueBalance <= 0) continue;

            var primaryContact = comp.Customers.FirstOrDefault(cu => !cu.IsArchived);
            var primaryContactName = primaryContact != null ? $"{primaryContact.FirstName} {primaryContact.LastName}".Trim() : null;

            var lastInv = compInvoices.OrderByDescending(i => i.IssuedAt).FirstOrDefault();
            var lastPmt = compInvoices.SelectMany(i => i.Payments).OrderByDescending(p => p.PaymentDate).FirstOrDefault();
            var lastSr = relevantServiceRequests.Where(s => (s.CompanyId.HasValue && s.CompanyId.Value == comp.Id) || (s.CustomerId.HasValue && compCustIds.Contains(s.CustomerId.Value))).OrderByDescending(s => s.CreatedAt).FirstOrDefault();

            var compTerms = !string.IsNullOrWhiteSpace(comp.DefaultPaymentTerms)
                ? comp.DefaultPaymentTerms.Trim()
                : (!string.IsNullOrWhiteSpace(lastInv?.PaymentTerms)
                    ? lastInv.PaymentTerms.Trim()
                    : "Not Set");

            resultList.Add(new CustomerFinancialAccountDto(
                comp.Id,
                "Company",
                comp.CompanyName,
                comp.TradeLicenseNumber,
                comp.TrnNumber,
                primaryContactName,
                comp.ContactPhone ?? primaryContact?.Phone,
                comp.ContactEmail ?? primaryContact?.Email,
                comp.City ?? "Dubai",
                comp.Address,
                compTerms,
                totalInvoiced,
                totalPaid,
                currentBalanceDue,
                overdueBalance,
                compInvoices.Count(i => i.BalanceDue > 0),
                overdueInvoices.Count,
                lastInv?.IssuedAt,
                lastPmt?.PaymentDate,
                lastSr?.ReferenceCode
            ));
        }

        // Process Standalone Customers
        foreach (var cust in standaloneCustomers)
        {
            var custInvoices = relevantInvoices.Where(i => 
                i.CustomerId == cust.Id || 
                (i.ServiceRequest?.CustomerId == cust.Id)
            ).ToList();

            var totalInvoiced = custInvoices.Sum(i => i.GrandTotal);
            var totalPaid = custInvoices.SelectMany(i => i.Payments).Sum(p => p.Amount);
            var currentBalanceDue = custInvoices.Sum(i => i.BalanceDue);

            var overdueInvoices = custInvoices.Where(i => i.BalanceDue > 0 && i.DueDate < now).ToList();
            var overdueBalance = overdueInvoices.Sum(i => i.BalanceDue);

            if (balanceOnly && currentBalanceDue <= 0) continue;
            if (overdueOnly && overdueBalance <= 0) continue;

            var primaryLoc = cust.Locations.FirstOrDefault(l => !l.IsArchived && l.IsPrimary) ?? cust.Locations.FirstOrDefault(l => !l.IsArchived);
            var lastInv = custInvoices.OrderByDescending(i => i.IssuedAt).FirstOrDefault();
            var lastPmt = custInvoices.SelectMany(i => i.Payments).OrderByDescending(p => p.PaymentDate).FirstOrDefault();
            var lastSr = relevantServiceRequests.Where(s => s.CustomerId == cust.Id).OrderByDescending(s => s.CreatedAt).FirstOrDefault();
            var custTerms = !string.IsNullOrWhiteSpace(lastInv?.PaymentTerms) ? lastInv.PaymentTerms : "Immediate Payment";

            resultList.Add(new CustomerFinancialAccountDto(
                cust.Id,
                "Customer",
                $"{cust.FirstName} {cust.LastName}".Trim(),
                null,
                null,
                $"{cust.FirstName} {cust.LastName}".Trim(),
                cust.Phone,
                cust.Email,
                primaryLoc?.City ?? "Dubai",
                primaryLoc?.Address,
                custTerms,
                totalInvoiced,
                totalPaid,
                currentBalanceDue,
                overdueBalance,
                custInvoices.Count(i => i.BalanceDue > 0),
                overdueInvoices.Count,
                lastInv?.IssuedAt,
                lastPmt?.PaymentDate,
                lastSr?.ReferenceCode
            ));
        }

        return Result.Success(resultList.OrderByDescending(a => a.CurrentBalanceDueAed).ToList());
    }

    public async Task<Result<CustomerFinancialAccountDto>> GetAccountByIdAsync(long accountId, string accountType = "Company", CancellationToken cancellationToken = default)
    {
        var all = await GetAllAccountsAsync(null, false, false, cancellationToken);
        if (all.IsFailure) return Result.Failure<CustomerFinancialAccountDto>(all.Error);

        var account = all.Value.FirstOrDefault(a => a.AccountId == accountId && a.AccountType.Equals(accountType, StringComparison.OrdinalIgnoreCase));
        if (account == null)
        {
            return Result.Failure<CustomerFinancialAccountDto>(new Error("Financial.AccountNotFound", $"Financial account with ID {accountId} ({accountType}) was not found."));
        }

        return Result.Success(account);
    }

    public async Task<Result<CustomerSoaDto>> GetCustomerSoaAsync(
        long accountId, 
        string accountType = "Company", 
        DateTime? from = null, 
        DateTime? to = null, 
        CancellationToken cancellationToken = default)
    {
        var accountResult = await GetAccountByIdAsync(accountId, accountType, cancellationToken);
        if (accountResult.IsFailure) return Result.Failure<CustomerSoaDto>(accountResult.Error);

        var account = accountResult.Value;
        var isCompany = accountType.Equals("Company", StringComparison.OrdinalIgnoreCase);

        var startOfFrom = from.HasValue ? from.Value.Date : new DateTime(DateTime.UtcNow.Year, 1, 1, 0, 0, 0, DateTimeKind.Utc);
        var endOfTo = to.HasValue ? to.Value.Date.AddDays(1).AddTicks(-1) : DateTime.UtcNow;
        var displayFromDate = startOfFrom;
        var displayToDate = to.HasValue ? to.Value.Date : DateTime.UtcNow.Date;
        var now = DateTime.UtcNow;

        var compCustIds = new HashSet<long>();
        if (isCompany)
        {
            compCustIds = (await _dbContext.Customers.AsNoTracking().Where(c => c.CompanyId == accountId).Select(c => c.Id).ToListAsync(cancellationToken)).ToHashSet();
        }

        // 1. Calculate Historical Opening Balance (all transactions strictly BEFORE startOfFrom)
        var priorInvoices = await _dbContext.Invoices.AsNoTracking()
            .Include(i => i.ServiceRequest)
            .Where(i => i.Status != InvoiceStatus.Draft && i.Status != InvoiceStatus.Cancelled && i.IssuedAt < startOfFrom)
            .Where(i => isCompany 
                ? (i.CompanyId == accountId || (i.CustomerId.HasValue && compCustIds.Contains(i.CustomerId.Value)) || (i.ServiceRequest != null && i.ServiceRequest.CustomerId.HasValue && compCustIds.Contains(i.ServiceRequest.CustomerId.Value)))
                : (i.CustomerId == accountId || (i.ServiceRequest != null && i.ServiceRequest.CustomerId == accountId)))
            .ToListAsync(cancellationToken);

        var priorInvoiceIds = priorInvoices.Select(i => i.Id).ToHashSet();

        var priorPayments = await _dbContext.InvoicePayments.AsNoTracking()
            .Where(p => priorInvoiceIds.Contains(p.InvoiceId) && p.PaymentDate < startOfFrom)
            .ToListAsync(cancellationToken);

        decimal openingBalance = priorInvoices.Sum(i => i.GrandTotal) - priorPayments.Sum(p => p.Amount);
        openingBalance = Math.Max(0.00m, openingBalance);

        // 2. Fetch Period Transactions (startOfFrom <= Date <= endOfTo)
        var periodInvoices = await _dbContext.Invoices.AsNoTracking()
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Equipment)
            .Include(i => i.Quotation)
            .Where(i => i.Status != InvoiceStatus.Draft && i.Status != InvoiceStatus.Cancelled && i.IssuedAt >= startOfFrom && i.IssuedAt <= endOfTo)
            .Where(i => isCompany 
                ? (i.CompanyId == accountId || (i.CustomerId.HasValue && compCustIds.Contains(i.CustomerId.Value)) || (i.ServiceRequest != null && i.ServiceRequest.CustomerId.HasValue && compCustIds.Contains(i.ServiceRequest.CustomerId.Value)))
                : (i.CustomerId == accountId || (i.ServiceRequest != null && i.ServiceRequest.CustomerId == accountId)))
            .ToListAsync(cancellationToken);

        var periodAllInvoicesForAccount = await _dbContext.Invoices.AsNoTracking()
            .Where(i => i.Status != InvoiceStatus.Cancelled)
            .Where(i => isCompany 
                ? (i.CompanyId == accountId || (i.CustomerId.HasValue && compCustIds.Contains(i.CustomerId.Value)) || (i.ServiceRequest != null && i.ServiceRequest.CustomerId.HasValue && compCustIds.Contains(i.ServiceRequest.CustomerId.Value)))
                : (i.CustomerId == accountId || (i.ServiceRequest != null && i.ServiceRequest.CustomerId == accountId)))
            .Select(i => i.Id)
            .ToListAsync(cancellationToken);

        var periodInvoiceIds = periodAllInvoicesForAccount.ToHashSet();

        var periodPayments = await _dbContext.InvoicePayments.AsNoTracking()
            .Include(p => p.Invoice)
                .ThenInclude(i => i.ServiceRequest)
            .Where(p => periodInvoiceIds.Contains(p.InvoiceId) && p.PaymentDate >= startOfFrom && p.PaymentDate <= endOfTo)
            .ToListAsync(cancellationToken);

        // 3. Assemble unified transaction stream strictly from Invoices (Debits) and Payments (Credits)
        var rawTransactions = new List<SoaTransactionDto>();

        foreach (var inv in periodInvoices)
        {
            var daysOverdue = inv.DueDate < now ? (now - inv.DueDate).Days : 0;
            rawTransactions.Add(new SoaTransactionDto(
                inv.Id,
                inv.IssuedAt,
                FinancialTransactionType.Invoice,
                inv.InvoiceType == InvoiceType.QuickFix ? "Quick Fix Invoice" : "Tax Invoice",
                inv.InvoiceNumber,
                inv.ScopeSummary ?? (inv.InvoiceType == InvoiceType.QuickFix ? "Emergency Quick Fix Service" : "Commercial Technical Service"),
                inv.ServiceRequest?.ReferenceCode,
                inv.Quotation?.QuotationNumber,
                inv.EquipmentSummarySnapshot ?? (inv.ServiceRequest?.Equipment != null ? $"{inv.ServiceRequest.Equipment.Brand} {inv.ServiceRequest.Equipment.Model}" : null),
                null,
                inv.GrandTotal,
                null,
                0m,
                inv.Status.ToString(),
                inv.DueDate,
                daysOverdue,
                inv.Id,
                inv.CreatedByName
            ));
        }

        foreach (var pmt in periodPayments)
        {
            rawTransactions.Add(new SoaTransactionDto(
                pmt.Id,
                pmt.PaymentDate,
                FinancialTransactionType.Payment,
                "Payment Received",
                pmt.PaymentReference ?? $"REC-{pmt.Id:D5}",
                $"Payment for {pmt.Invoice?.InvoiceNumber ?? "Invoice"} via {pmt.PaymentMethod}",
                pmt.Invoice?.ServiceRequest?.ReferenceCode,
                null,
                null,
                pmt.PaymentMethod,
                null,
                pmt.Amount,
                0m,
                "Cleared",
                null,
                0,
                pmt.Id,
                null
            ));
        }

        // 4. Sort chronologically and calculate running balance
        var sorted = rawTransactions.OrderBy(t => t.TransactionDate).ThenBy(t => t.Id).ToList();

        decimal currentRunningBalance = openingBalance;
        decimal periodDebits = 0m;
        decimal periodCredits = 0m;

        var finalLedger = new List<SoaTransactionDto>();

        foreach (var tx in sorted)
        {
            if (tx.DebitAmountAed.HasValue)
            {
                currentRunningBalance += tx.DebitAmountAed.Value;
                periodDebits += tx.DebitAmountAed.Value;
            }
            if (tx.CreditAmountAed.HasValue)
            {
                currentRunningBalance -= tx.CreditAmountAed.Value;
                periodCredits += tx.CreditAmountAed.Value;
            }

            finalLedger.Add(tx with { RunningBalanceAed = currentRunningBalance });
        }

        var closingBalance = openingBalance + periodDebits - periodCredits;

        // 5. Compute Aging on active open invoices
        var openAccountInvoices = await _dbContext.Invoices.AsNoTracking()
            .Where(i => i.Status != InvoiceStatus.Draft && i.Status != InvoiceStatus.Cancelled && i.BalanceDue > 0)
            .Where(i => isCompany 
                ? (i.CompanyId == accountId || (i.CustomerId.HasValue && compCustIds.Contains(i.CustomerId.Value)))
                : (i.CustomerId == accountId))
            .Select(i => new { i.DueDate, i.BalanceDue })
            .ToListAsync(cancellationToken);

        decimal agingCurrent = 0m;
        decimal aging1To30 = 0m;
        decimal aging31To60 = 0m;
        decimal aging61To90 = 0m;
        decimal aging90Plus = 0m;
        decimal totalOutstanding = 0m;

        foreach (var inv in openAccountInvoices)
        {
            totalOutstanding += inv.BalanceDue;
            if (now <= inv.DueDate)
            {
                agingCurrent += inv.BalanceDue;
            }
            else
            {
                var dOver = (now - inv.DueDate).Days;
                if (dOver <= 30) aging1To30 += inv.BalanceDue;
                else if (dOver <= 60) aging31To60 += inv.BalanceDue;
                else if (dOver <= 90) aging61To90 += inv.BalanceDue;
                else aging90Plus += inv.BalanceDue;
            }
        }

        var agingSummary = new AgingSummaryDto(
            agingCurrent,
            aging1To30,
            aging31To60,
            aging61To90,
            aging90Plus,
            totalOutstanding
        );

        var operatorName = _currentUserService.Username ?? "Administrator";

        return Result.Success(new CustomerSoaDto(
            account,
            displayFromDate,
            displayToDate,
            openingBalance,
            periodDebits,
            periodCredits,
            closingBalance,
            finalLedger,
            agingSummary,
            DateTime.UtcNow,
            operatorName
        ));
    }

    public async Task<Result<List<OutstandingInvoiceReportItemDto>>> GetOutstandingInvoicesAsync(
        long accountId, 
        string accountType = "Company", 
        CancellationToken cancellationToken = default)
    {
        var isCompany = accountType.Equals("Company", StringComparison.OrdinalIgnoreCase);
        var now = DateTime.UtcNow;

        var compCustIds = new HashSet<long>();
        if (isCompany)
        {
            compCustIds = (await _dbContext.Customers.AsNoTracking().Where(c => c.CompanyId == accountId).Select(c => c.Id).ToListAsync(cancellationToken)).ToHashSet();
        }

        var invoices = await _dbContext.Invoices.AsNoTracking()
            .Include(i => i.ServiceRequest)
            .Where(i => i.Status != InvoiceStatus.Draft && i.Status != InvoiceStatus.Cancelled && i.BalanceDue > 0)
            .Where(i => isCompany 
                ? (i.CompanyId == accountId || (i.CustomerId.HasValue && compCustIds.Contains(i.CustomerId.Value)) || (i.ServiceRequest != null && i.ServiceRequest.CustomerId.HasValue && compCustIds.Contains(i.ServiceRequest.CustomerId.Value)))
                : (i.CustomerId == accountId || (i.ServiceRequest != null && i.ServiceRequest.CustomerId == accountId)))
            .OrderBy(i => i.DueDate)
            .ToListAsync(cancellationToken);

        var list = invoices.Select(i => new OutstandingInvoiceReportItemDto(
            i.Id,
            i.InvoiceNumber,
            i.IssuedAt,
            i.DueDate,
            i.DueDate < now ? (now - i.DueDate).Days : 0,
            i.DueDate < now ? "OVERDUE" : "CURRENT",
            i.ServiceRequest?.ReferenceCode,
            i.ScopeSummary ?? (i.InvoiceType == InvoiceType.QuickFix ? "Emergency Quick Fix Service" : "Commercial Technical Service"),
            i.Subtotal,
            i.VatAmount,
            i.GrandTotal,
            i.AmountPaid,
            i.BalanceDue
        )).ToList();

        return Result.Success(list);
    }

    public async Task<Result<List<PaymentHistoryReportItemDto>>> GetPaymentHistoryAsync(
        long accountId, 
        string accountType = "Company", 
        DateTime? from = null, 
        DateTime? to = null, 
        CancellationToken cancellationToken = default)
    {
        var isCompany = accountType.Equals("Company", StringComparison.OrdinalIgnoreCase);
        var startOfFrom = from.HasValue ? from.Value.Date : (DateTime?)null;
        var endOfTo = to.HasValue ? to.Value.Date.AddDays(1).AddTicks(-1) : (DateTime?)null;

        var compCustIds = new HashSet<long>();
        if (isCompany)
        {
            compCustIds = (await _dbContext.Customers.AsNoTracking().Where(c => c.CompanyId == accountId).Select(c => c.Id).ToListAsync(cancellationToken)).ToHashSet();
        }

        var invoiceIds = await _dbContext.Invoices.AsNoTracking()
            .Where(i => i.Status != InvoiceStatus.Cancelled)
            .Where(i => isCompany 
                ? (i.CompanyId == accountId || (i.CustomerId.HasValue && compCustIds.Contains(i.CustomerId.Value)) || (i.ServiceRequest != null && i.ServiceRequest.CustomerId.HasValue && compCustIds.Contains(i.ServiceRequest.CustomerId.Value)))
                : (i.CustomerId == accountId || (i.ServiceRequest != null && i.ServiceRequest.CustomerId == accountId)))
            .Select(i => i.Id)
            .ToListAsync(cancellationToken);

        var query = _dbContext.InvoicePayments.AsNoTracking()
            .Include(p => p.Invoice)
                .ThenInclude(i => i.ServiceRequest)
            .Where(p => invoiceIds.Contains(p.InvoiceId));

        if (startOfFrom.HasValue) query = query.Where(p => p.PaymentDate >= startOfFrom.Value);
        if (endOfTo.HasValue) query = query.Where(p => p.PaymentDate <= endOfTo.Value);

        var payments = await query.OrderByDescending(p => p.PaymentDate).ToListAsync(cancellationToken);

        var list = payments.Select(p => new PaymentHistoryReportItemDto(
            p.Id,
            p.PaymentReference ?? $"REC-{p.Id:D5}",
            p.PaymentDate,
            p.PaymentMethod,
            p.PaymentReference,
            p.Invoice?.InvoiceNumber,
            p.Invoice?.ServiceRequest?.ReferenceCode,
            p.Amount,
            p.Notes
        )).ToList();

        return Result.Success(list);
    }

    public async Task<Result<List<WorkHistoryReportItemDto>>> GetWorkHistoryAsync(
        long accountId, 
        string accountType = "Company", 
        DateTime? from = null, 
        DateTime? to = null, 
        CancellationToken cancellationToken = default)
    {
        var isCompany = accountType.Equals("Company", StringComparison.OrdinalIgnoreCase);
        var startOfFrom = from.HasValue ? from.Value.Date : (DateTime?)null;
        var endOfTo = to.HasValue ? to.Value.Date.AddDays(1).AddTicks(-1) : (DateTime?)null;

        var compCustIds = new HashSet<long>();
        if (isCompany)
        {
            compCustIds = (await _dbContext.Customers.AsNoTracking().Where(c => c.CompanyId == accountId).Select(c => c.Id).ToListAsync(cancellationToken)).ToHashSet();
        }

        var query = _dbContext.ServiceRequests.AsNoTracking()
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Invoices)
            .Where(s => isCompany 
                ? (s.Customer != null && s.Customer.CompanyId == accountId) || (s.CustomerId.HasValue && compCustIds.Contains(s.CustomerId.Value))
                : s.CustomerId == accountId);

        if (startOfFrom.HasValue) query = query.Where(s => s.CreatedAt >= startOfFrom.Value);
        if (endOfTo.HasValue) query = query.Where(s => s.CreatedAt <= endOfTo.Value);

        var requests = await query.OrderByDescending(s => s.CreatedAt).ToListAsync(cancellationToken);

        var list = requests.Select(s => {
            var activeInv = s.Invoices.FirstOrDefault(i => i.Status != InvoiceStatus.Cancelled);
            return new WorkHistoryReportItemDto(
                s.Id,
                s.ReferenceCode,
                s.CreatedAt,
                s.ServiceType.ToString(),
                s.Status.ToString(),
                s.Equipment != null ? $"{s.Equipment.Brand} {s.Equipment.Model} ({s.Equipment.SerialNumber})" : s.EquipmentType,
                s.DiagnosticFindings ?? s.ProblemDescription,
                s.AssignedStaffMember?.StaffName,
                activeInv?.InvoiceNumber,
                activeInv?.GrandTotal,
                activeInv?.Status.ToString()
            );
        }).ToList();

        return Result.Success(list);
    }
}
