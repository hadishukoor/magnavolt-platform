using System.Net;
using System.Net.Mail;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Notifications;
using Magnavolt.Core.Entities;
using Magnavolt.Infrastructure.Data;
using Magnavolt.Infrastructure.Notifications.Templates;

namespace Magnavolt.Infrastructure.Notifications;

public class EmailService : IEmailService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly IPdfService _pdfService;
    private readonly IConfiguration _configuration;
    private readonly ICurrentUserService _currentUserService;
    private readonly ILogger<EmailService> _logger;

    public EmailService(
        MagnavoltDbContext dbContext,
        IPdfService pdfService,
        IConfiguration configuration,
        ICurrentUserService currentUserService,
        ILogger<EmailService> logger)
    {
        _dbContext = dbContext;
        _pdfService = pdfService;
        _configuration = configuration;
        _currentUserService = currentUserService;
        _logger = logger;
    }

    public async Task<Result<EmailDeliveryResultDto>> SendQuotationEmailAsync(long quotationId, SendEmailRequestDto request, CancellationToken cancellationToken = default)
    {
        var quotation = await _dbContext.Quotations
            .AsNoTracking()
            .Include(q => q.Customer)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
            .FirstOrDefaultAsync(q => q.Id == quotationId, cancellationToken);

        if (quotation == null)
        {
            return Result.Failure<EmailDeliveryResultDto>(new Error("Quotation.NotFound", $"Quotation with ID {quotationId} was not found."));
        }

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);

        // Auto-resolve recipient email: Use customer email unless override provided
        var recipientEmail = !string.IsNullOrWhiteSpace(request.OverrideRecipientEmail)
            ? request.OverrideRecipientEmail.Trim()
            : quotation.ServiceRequest?.Customer?.Email ?? quotation.Customer?.Email;

        if (string.IsNullOrWhiteSpace(recipientEmail))
        {
            return Result.Failure<EmailDeliveryResultDto>(new Error("Email.NoRecipient", "Recipient email address is missing and could not be resolved from customer profile."));
        }

        var subject = $"Quotation {quotation.QuotationNumber} — MAGNAVOLT Technical Services";
        var htmlBody = QuotationEmailTemplate.BuildHtmlBody(quotation, primaryCompany, request.CustomNotes);

        // Generate PDF attachment
        var pdfResult = await _pdfService.GenerateQuotationPdfAsync(quotationId, cancellationToken);
        if (pdfResult.IsFailure)
        {
            return Result.Failure<EmailDeliveryResultDto>(pdfResult.Error);
        }

        var fileName = $"Quotation-{quotation.QuotationNumber}.pdf";

        // Dispatch Email
        var isDispatched = await DispatchEmailAsync(recipientEmail, subject, htmlBody, pdfResult.Value, fileName, cancellationToken);

        // Record AuditLog history
        var auditAction = isDispatched
            ? $"Emailed Quotation {quotation.QuotationNumber} to {recipientEmail}."
            : $"Attempted email for Quotation {quotation.QuotationNumber} to {recipientEmail}.";

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "Quotation",
            EntityId = quotation.Id,
            Action = auditAction,
            PerformedByUserId = _currentUserService.UserId ?? 1,
            CreatedAt = DateTime.UtcNow
        });
        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(new EmailDeliveryResultDto
        {
            Success = isDispatched,
            RecipientEmail = recipientEmail,
            Subject = subject,
            Message = isDispatched
                ? $"Email with quotation PDF attachment successfully dispatched to {recipientEmail}."
                : $"Email prepared for {recipientEmail}. SMTP credentials unconfigured in environment/user secrets.",
            SentAt = DateTime.UtcNow
        });
    }

    public async Task<Result<EmailDeliveryResultDto>> SendInvoiceEmailAsync(long invoiceId, SendEmailRequestDto request, CancellationToken cancellationToken = default)
    {
        var invoice = await _dbContext.Invoices
            .AsNoTracking()
            .Include(i => i.Customer)
            .Include(i => i.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
            .Include(i => i.Quotation)
                .ThenInclude(q => q.ServiceRequest)
                    .ThenInclude(sr => sr.Customer)
            .Include(i => i.Quotation)
                .ThenInclude(q => q.Customer)
            .FirstOrDefaultAsync(i => i.Id == invoiceId, cancellationToken);

        if (invoice == null)
        {
            return Result.Failure<EmailDeliveryResultDto>(new Error("Invoice.NotFound", $"Invoice with ID {invoiceId} was not found."));
        }

        var primaryCompany = await GetPrimaryCompanyAsync(cancellationToken);

        // Auto-resolve recipient email: Use customer email unless override provided
        var recipientEmail = !string.IsNullOrWhiteSpace(request.OverrideRecipientEmail)
            ? request.OverrideRecipientEmail.Trim()
            : invoice.Quotation?.ServiceRequest?.Customer?.Email
              ?? invoice.Customer?.Email
              ?? invoice.ServiceRequest?.Customer?.Email
              ?? invoice.Quotation?.Customer?.Email;

        if (string.IsNullOrWhiteSpace(recipientEmail))
        {
            return Result.Failure<EmailDeliveryResultDto>(new Error("Email.NoRecipient", "Recipient email address is missing and could not be resolved from customer profile."));
        }

        var subject = $"Invoice {invoice.InvoiceNumber} — MAGNAVOLT Technical Services";
        var htmlBody = InvoiceEmailTemplate.BuildHtmlBody(invoice, primaryCompany, request.CustomNotes);

        // Generate PDF attachment
        var pdfResult = await _pdfService.GenerateInvoicePdfAsync(invoiceId, cancellationToken);
        if (pdfResult.IsFailure)
        {
            return Result.Failure<EmailDeliveryResultDto>(pdfResult.Error);
        }

        var fileName = $"Invoice-{invoice.InvoiceNumber}.pdf";

        // Dispatch Email
        var isDispatched = await DispatchEmailAsync(recipientEmail, subject, htmlBody, pdfResult.Value, fileName, cancellationToken);

        // Record AuditLog history
        var auditAction = isDispatched
            ? $"Emailed Invoice {invoice.InvoiceNumber} to {recipientEmail}."
            : $"Attempted email for Invoice {invoice.InvoiceNumber} to {recipientEmail}.";

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "Invoice",
            EntityId = invoice.Id,
            Action = auditAction,
            PerformedByUserId = _currentUserService.UserId ?? 1,
            CreatedAt = DateTime.UtcNow
        });
        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(new EmailDeliveryResultDto
        {
            Success = isDispatched,
            RecipientEmail = recipientEmail,
            Subject = subject,
            Message = isDispatched
                ? $"Email with invoice PDF attachment successfully dispatched to {recipientEmail}."
                : $"Email prepared for {recipientEmail}. SMTP credentials unconfigured in environment/user secrets.",
            SentAt = DateTime.UtcNow
        });
    }

    private async Task<bool> DispatchEmailAsync(string recipientEmail, string subject, string htmlBody, byte[] pdfAttachmentBytes, string pdfFileName, CancellationToken cancellationToken)
    {
        var host = _configuration["SmtpSettings:Host"] ?? "smtp.gmail.com";
        var port = int.TryParse(_configuration["SmtpSettings:Port"], out var p) ? p : 587;
        var senderEmail = _configuration["SmtpSettings:SenderEmail"] ?? "admin@magnavoltuae.com";
        var senderName = _configuration["SmtpSettings:SenderName"] ?? "MAGNAVOLT Technical Services";

        // Read credentials securely from Environment Variables (SMTP_USERNAME / SMTP_PASSWORD) or User Secrets
        var username = Environment.GetEnvironmentVariable("SMTP_USERNAME") ?? _configuration["SmtpSettings:Username"];
        var password = Environment.GetEnvironmentVariable("SMTP_PASSWORD") ?? _configuration["SmtpSettings:Password"];

        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password))
        {
            _logger.LogWarning("SMTP credentials (SMTP_USERNAME / SMTP_PASSWORD) not configured. Email to {Recipient} prepared successfully.", recipientEmail);
            return false;
        }

        try
        {
            using var message = new MailMessage();
            message.From = new MailAddress(senderEmail, senderName);
            message.To.Add(new MailAddress(recipientEmail));
            message.Subject = subject;
            message.Body = htmlBody;
            message.IsBodyHtml = true;

            using var stream = new MemoryStream(pdfAttachmentBytes);
            var attachment = new Attachment(stream, pdfFileName, "application/pdf");
            message.Attachments.Add(attachment);

            using var client = new SmtpClient(host, port);
            client.Credentials = new NetworkCredential(username, password);
            client.EnableSsl = true;

            await client.SendMailAsync(message, cancellationToken);
            _logger.LogInformation("Successfully sent email with attachment {FileName} to {Recipient}", pdfFileName, recipientEmail);
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {Recipient}", recipientEmail);
            return false;
        }
    }

    private async Task<Company> GetPrimaryCompanyAsync(CancellationToken cancellationToken)
    {
        var company = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
        if (company != null) return company;

        return new Company
        {
            Id = 1,
            CompanyName = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            Address = "Musaffah 32, Abu Dhabi, United Arab Emirates",
            City = "Abu Dhabi",
            TrnNumber = "",
            TradeLicenseNumber = "CN-6650361"
        };
    }
}
