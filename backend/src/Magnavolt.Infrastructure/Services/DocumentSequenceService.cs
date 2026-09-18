using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Logging;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Core.Entities;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class DocumentSequenceService : IDocumentSequenceService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly ILogger<DocumentSequenceService> _logger;

    public DocumentSequenceService(
        MagnavoltDbContext dbContext,
        ILogger<DocumentSequenceService> logger)
    {
        _dbContext = dbContext;
        _logger = logger;
    }

    public async Task<string> GetNextQuotationNumberAsync(int? year = null, CancellationToken cancellationToken = default)
    {
        var targetYear = year ?? DateTime.UtcNow.Year;
        var seq = await GetNextSequenceNumberAsync("Quotation", targetYear, cancellationToken);
        return $"QT-{targetYear}-{seq:D4}";
    }

    public async Task<string> GetNextCommercialQuotationNumberAsync(int? year = null, CancellationToken cancellationToken = default)
    {
        var targetYear = year ?? DateTime.UtcNow.Year;
        var seq = await GetNextSequenceNumberAsync("CommercialQuotation", targetYear, cancellationToken);
        return $"CQ-{targetYear}-{seq:D4}";
    }

    public async Task<string> GetNextInvoiceNumberAsync(int? year = null, CancellationToken cancellationToken = default)
    {
        var targetYear = year ?? DateTime.UtcNow.Year;
        var seq = await GetNextSequenceNumberAsync("Invoice", targetYear, cancellationToken);
        return $"INV-{targetYear}-{seq:D4}";
    }

    public async Task<string> GetNextServiceRequestNumberAsync(int? year = null, CancellationToken cancellationToken = default)
    {
        var targetYear = year ?? DateTime.UtcNow.Year;
        var seq = await GetNextSequenceNumberAsync("ServiceRequest", targetYear, cancellationToken);
        return $"SR-{targetYear}-{seq:D4}";
    }

    public async Task<string> GetNextSparePartsOrderNumberAsync(int? year = null, CancellationToken cancellationToken = default)
    {
        var targetYear = year ?? DateTime.UtcNow.Year;
        var seq = await GetNextSequenceNumberAsync("SparePartsOrder", targetYear, cancellationToken);
        return $"PO-{targetYear}-{seq:D4}";
    }

    public async Task<string> GetNextQuickFixNumberAsync(int? year = null, CancellationToken cancellationToken = default)
    {
        var targetYear = year ?? DateTime.UtcNow.Year;
        var seq = await GetNextSequenceNumberAsync("QuickFix", targetYear, cancellationToken);
        return $"QF-{targetYear}-{seq:D4}";
    }

    public async Task<long> GetNextSequenceNumberAsync(string sequenceType, int year, CancellationToken cancellationToken = default)
    {
        var lockKey = $"magnavolt_seq_{sequenceType}_{year}";
        var connection = _dbContext.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        // Acquire advisory lock with 30-second timeout to serialize sequence allocation safely
        await using (var lockCmd = connection.CreateCommand())
        {
            lockCmd.CommandText = "SELECT GET_LOCK(@lockKey, 30);";
            var param = lockCmd.CreateParameter();
            param.ParameterName = "@lockKey";
            param.Value = lockKey;
            lockCmd.Parameters.Add(param);

            if (_dbContext.Database.CurrentTransaction != null)
            {
                lockCmd.Transaction = _dbContext.Database.CurrentTransaction.GetDbTransaction();
            }

            var lockResult = await lockCmd.ExecuteScalarAsync(cancellationToken);
            if (Convert.ToInt32(lockResult) != 1)
            {
                throw new InvalidOperationException($"Could not acquire sequence lock for {lockKey}");
            }
        }

        try
        {
            var sequence = await _dbContext.DocumentSequences
                .FirstOrDefaultAsync(s => s.SequenceType == sequenceType && s.Year == year, cancellationToken);

            long nextNumber;
            if (sequence == null)
            {
                var highestExisting = await GetHighestExistingNumberAsync(sequenceType, year, cancellationToken);
                nextNumber = highestExisting + 1;

                sequence = new DocumentSequence
                {
                    SequenceType = sequenceType,
                    Year = year,
                    LastNumber = nextNumber,
                    UpdatedAt = DateTime.UtcNow
                };
                _dbContext.DocumentSequences.Add(sequence);
            }
            else
            {
                sequence.LastNumber++;
                nextNumber = sequence.LastNumber;
                sequence.UpdatedAt = DateTime.UtcNow;
            }

            await _dbContext.SaveChangesAsync(cancellationToken);
            _logger.LogInformation("Allocated sequence {SequenceType} for {Year}: {NextNumber}", sequenceType, year, nextNumber);
            return nextNumber;
        }
        finally
        {
            try
            {
                await using var unlockCmd = connection.CreateCommand();
                unlockCmd.CommandText = "SELECT RELEASE_LOCK(@lockKey);";
                var param = unlockCmd.CreateParameter();
                param.ParameterName = "@lockKey";
                param.Value = lockKey;
                unlockCmd.Parameters.Add(param);

                if (_dbContext.Database.CurrentTransaction != null)
                {
                    unlockCmd.Transaction = _dbContext.Database.CurrentTransaction.GetDbTransaction();
                }

                await unlockCmd.ExecuteScalarAsync(CancellationToken.None);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to explicitly release sequence lock {LockKey}", lockKey);
            }
        }
    }

    private async Task<long> GetHighestExistingNumberAsync(string sequenceType, int year, CancellationToken cancellationToken)
    {
        long maxFound = 0;
        var prefix = sequenceType switch
        {
            "Quotation" => $"QT-{year}-",
            "CommercialQuotation" => $"CQ-{year}-",
            "Invoice" => $"INV-{year}-",
            "ServiceRequest" => $"SR-{year}-",
            "SparePartsOrder" => $"PO-{year}-",
            "QuickFix" => $"QF-{year}-",
            _ => null
        };

        if (prefix == null) return 0;

        switch (sequenceType)
        {
            case "Quotation":
            case "CommercialQuotation":
                var quotationNumbers = await _dbContext.Quotations
                    .Where(q => q.QuotationNumber.StartsWith(prefix))
                    .Select(q => q.QuotationNumber)
                    .ToListAsync(cancellationToken);
                maxFound = ExtractMaxSequenceNumber(quotationNumbers, prefix);
                break;

            case "Invoice":
                var invoiceNumbers = await _dbContext.Invoices
                    .Where(i => i.InvoiceNumber.StartsWith(prefix))
                    .Select(i => i.InvoiceNumber)
                    .ToListAsync(cancellationToken);
                maxFound = ExtractMaxSequenceNumber(invoiceNumbers, prefix);
                break;

            case "ServiceRequest":
                var srNumbers = await _dbContext.ServiceRequests
                    .Where(sr => sr.ReferenceCode.StartsWith(prefix))
                    .Select(sr => sr.ReferenceCode)
                    .ToListAsync(cancellationToken);
                maxFound = ExtractMaxSequenceNumber(srNumbers, prefix);
                break;

            case "SparePartsOrder":
                var poNumbers = await _dbContext.SparePartsOrders
                    .Where(po => po.OrderReference.StartsWith(prefix))
                    .Select(po => po.OrderReference)
                    .ToListAsync(cancellationToken);
                maxFound = ExtractMaxSequenceNumber(poNumbers, prefix);
                break;
        }

        return maxFound;
    }

    private static long ExtractMaxSequenceNumber(IEnumerable<string> documentCodes, string prefix)
    {
        long max = 0;
        foreach (var code in documentCodes)
        {
            if (string.IsNullOrWhiteSpace(code) || !code.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
                continue;

            var suffix = code.Substring(prefix.Length).Trim();
            var parts = suffix.Split('-', StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length > 0 && long.TryParse(parts[0], out var num))
            {
                if (num > max) max = num;
            }
        }
        return max;
    }
}
