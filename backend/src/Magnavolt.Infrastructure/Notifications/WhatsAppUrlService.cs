using System.Web;
using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Notifications;
using Magnavolt.Core.Entities;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Notifications;

public class WhatsAppUrlService : IWhatsAppUrlService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;

    public WhatsAppUrlService(
        MagnavoltDbContext dbContext,
        ICurrentUserService currentUserService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
    }

    public async Task<Result<WhatsAppUrlResponseDto>> GenerateQuotationWhatsAppUrlAsync(long quotationId, CancellationToken cancellationToken = default)
    {
        var quotation = await _dbContext.Quotations
            .AsNoTracking()
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr!.Customer)
            .FirstOrDefaultAsync(q => q.Id == quotationId, cancellationToken);

        if (quotation == null)
        {
            return Result.Failure<WhatsAppUrlResponseDto>(new Error("Quotation.NotFound", $"Quotation with ID {quotationId} was not found."));
        }

        var customer = quotation.ServiceRequest?.Customer;
        var rawPhone = customer?.Phone ?? quotation.PhoneSnapshot ?? string.Empty;
        var cleanPhone = CleanPhoneNumber(rawPhone);

        if (string.IsNullOrWhiteSpace(cleanPhone) || cleanPhone.Length < 7)
        {
            return Result.Failure<WhatsAppUrlResponseDto>(new Error("Customer.MissingPhone", "Customer WhatsApp phone number is not available. Please update the customer record with a valid phone number."));
        }

        var customerName = !string.IsNullOrWhiteSpace(quotation.CustomerNameSnapshot)
            ? quotation.CustomerNameSnapshot
            : (customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : "Valued Customer");

        var message = $"Hello {customerName},\n\nYour MAGNAVOLT commercial quotation {quotation.QuotationNumber} has been prepared for AED {quotation.GrandTotal:N2}.\n\nYour quotation has been generated. You may download your document from your customer portal or contact us directly.\n\nThank you,\nMAGNAVOLT Technical Services L.L.C - S.P.C";

        var encodedMessage = HttpUtility.UrlEncode(message);
        var url = $"https://wa.me/{cleanPhone}?text={encodedMessage}";

        // Record AuditLog history
        var performerId = _currentUserService.UserId ?? 1;
        var auditLog = new AuditLog
        {
            EntityName = "Quotation",
            EntityId = quotation.Id,
            Action = $"WhatsApp URL generated for Quotation {quotation.QuotationNumber}.",
            PerformedByUserId = performerId,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(new WhatsAppUrlResponseDto
        {
            WhatsAppUrl = url,
            RecipientPhone = rawPhone,
            PreformattedMessage = message
        });
    }

    public async Task<Result<WhatsAppUrlResponseDto>> GenerateInvoiceWhatsAppUrlAsync(long invoiceId, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
            .AsNoTracking()
            .Include(i => i.Quotation)
                .ThenInclude(q => q!.ServiceRequest)
                    .ThenInclude(sr => sr!.Customer)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr!.Customer)
            .FirstOrDefaultAsync(i => i.Id == invoiceId, cancellationToken);

        if (invoice == null)
        {
            return Result.Failure<WhatsAppUrlResponseDto>(new Error("Invoice.NotFound", $"Invoice with ID {invoiceId} was not found."));
        }

        var customer = invoice.Quotation?.ServiceRequest?.Customer ?? invoice.ServiceRequest?.Customer;
        var rawPhone = customer?.Phone ?? invoice.PhoneSnapshot ?? string.Empty;
        var cleanPhone = CleanPhoneNumber(rawPhone);

        if (string.IsNullOrWhiteSpace(cleanPhone) || cleanPhone.Length < 7)
        {
            return Result.Failure<WhatsAppUrlResponseDto>(new Error("Customer.MissingPhone", "Customer WhatsApp phone number is not available. Please update the customer record with a valid phone number."));
        }

        var customerName = !string.IsNullOrWhiteSpace(invoice.CustomerNameSnapshot)
            ? invoice.CustomerNameSnapshot
            : (customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : "Valued Customer");

        var isQuickFix = invoice.Quotation == null || invoice.InvoiceType == Magnavolt.Core.Enums.InvoiceType.QuickFix;
        var docDescription = isQuickFix ? "Quick Fix service invoice" : "invoice";

        var message = $"Hello {customerName},\n\nYour MAGNAVOLT {docDescription} {invoice.InvoiceNumber} has been generated for AED {invoice.GrandTotal:N2}.\n\nYour invoice has been generated. You may download your document from your customer portal or contact us directly.\n\nThank you,\nMAGNAVOLT Technical Services L.L.C - S.P.C";

        var encodedMessage = HttpUtility.UrlEncode(message);
        var url = $"https://wa.me/{cleanPhone}?text={encodedMessage}";

        // Record AuditLog history
        var performerId = _currentUserService.UserId ?? 1;
        var auditLog = new AuditLog
        {
            EntityName = "Invoice",
            EntityId = invoice.Id,
            Action = $"WhatsApp URL generated for Invoice {invoice.InvoiceNumber}.",
            PerformedByUserId = performerId,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(new WhatsAppUrlResponseDto
        {
            WhatsAppUrl = url,
            RecipientPhone = rawPhone,
            PreformattedMessage = message
        });
    }

    public static string CleanPhoneNumber(string phone)
    {
        if (string.IsNullOrWhiteSpace(phone)) return string.Empty;

        // Remove spaces, dashes, plus signs, brackets
        var cleaned = new string(phone.Where(char.IsDigit).ToArray());

        // Case 1: 9-digit UAE mobile without leading 0 (50xxxxxxx, 52xxxxxxx, 54xxxxxxx, 55xxxxxxx, 56xxxxxxx, 58xxxxxxx)
        if (cleaned.Length == 9 && cleaned.StartsWith("5"))
        {
            cleaned = "971" + cleaned;
        }
        // Case 2: 10-digit UAE mobile with leading 0 (050xxxxxxx, 052xxxxxxx, etc.)
        else if (cleaned.Length == 10 && cleaned.StartsWith("05"))
        {
            cleaned = "971" + cleaned.Substring(1);
        }
        // Case 3: 9-digit UAE landline with leading 0 (02xxxxxxx, 03xxxxxxx, 04xxxxxxx, etc.)
        else if (cleaned.Length == 9 && (cleaned.StartsWith("02") || cleaned.StartsWith("03") || cleaned.StartsWith("04") || cleaned.StartsWith("06") || cleaned.StartsWith("07") || cleaned.StartsWith("09")))
        {
            cleaned = "971" + cleaned.Substring(1);
        }
        // Case 4: 8-digit UAE landline without leading 0 (2xxxxxxx, 4xxxxxxx, etc.)
        else if (cleaned.Length == 8 && (cleaned.StartsWith("2") || cleaned.StartsWith("3") || cleaned.StartsWith("4") || cleaned.StartsWith("6") || cleaned.StartsWith("7") || cleaned.StartsWith("9")))
        {
            cleaned = "971" + cleaned;
        }
        // Case 5: Already starts with 00971
        else if (cleaned.StartsWith("00971"))
        {
            cleaned = cleaned.Substring(2);
        }

        return cleaned;
    }
}
