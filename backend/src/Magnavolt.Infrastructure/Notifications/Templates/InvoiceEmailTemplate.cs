using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Notifications.Templates;

public static class InvoiceEmailTemplate
{
    public static string BuildHtmlBody(Invoice invoice, Company company, string? customNotes)
    {
        var customer = invoice.Quotation.ServiceRequest.Customer;
        var customerName = $"{customer.FirstName} {customer.LastName}";
        var notesBlock = !string.IsNullOrWhiteSpace(customNotes)
            ? $"<div style='margin-top: 15px; padding: 12px; background-color: #F8FAFC; border-left: 4px solid #E09C47; font-size: 14px; color: #334155;'><strong>Message from MAGNAVOLT:</strong><br/>{customNotes}</div>"
            : string.Empty;

        return $@"
<!DOCTYPE html>
<html>
<head>
    <meta charset='utf-8' />
    <style>
        body {{ font-family: Arial, sans-serif; background-color: #F1F5F9; margin: 0; padding: 20px; }}
        .container {{ max-width: 600px; background-color: #FFFFFF; margin: 0 auto; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }}
        .header {{ background-color: #1D293B; color: #FFFFFF; padding: 25px; text-align: left; }}
        .header h1 {{ margin: 0; font-size: 20px; text-transform: uppercase; letter-spacing: 1px; }}
        .header p {{ margin: 5px 0 0 0; color: #E09C47; font-size: 13px; font-weight: bold; }}
        .content {{ padding: 25px; color: #334155; line-height: 1.6; }}
        .summary-card {{ background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 6px; padding: 15px; margin: 20px 0; }}
        .summary-card table {{ width: 100%; border-collapse: collapse; }}
        .summary-card td {{ padding: 6px 0; font-size: 14px; }}
        .footer {{ background-color: #F8FAFC; border-top: 1px solid #E2E8F0; padding: 15px; text-align: center; font-size: 12px; color: #64748B; }}
    </style>
</head>
<body>
    <div class='container'>
        <div class='header'>
            <h1>{company.CompanyName}</h1>
            <p>Commercial Invoice — {invoice.InvoiceNumber}</p>
        </div>
        <div class='content'>
            <p>Dear <strong>{customerName}</strong>,</p>
            <p>Please find attached commercial invoice <strong>{invoice.InvoiceNumber}</strong> generated for approved quotation <strong>{invoice.Quotation.QuotationNumber}</strong>.</p>
            
            {notesBlock}

            <div class='summary-card'>
                <table>
                    <tr><td><strong>Invoice Ref:</strong></td><td align='right'>{invoice.InvoiceNumber}</td></tr>
                    <tr><td><strong>Quotation Ref:</strong></td><td align='right'>{invoice.Quotation.QuotationNumber}</td></tr>
                    <tr><td><strong>Issue Date:</strong></td><td align='right'>{invoice.IssuedAt:yyyy-MM-dd}</td></tr>
                    <tr><td><strong>Payment Terms:</strong></td><td align='right'>{invoice.PaymentTerms}</td></tr>
                    <tr><td><strong>Amount Payable:</strong></td><td align='right'><strong>{invoice.GrandTotal:N2} AED</strong></td></tr>
                </table>
            </div>

            <p>The official invoice PDF document is attached to this email. Please remit payment according to the agreed terms.</p>
            <p>Best regards,<br/><strong>MAGNAVOLT Finance & Accounts</strong></p>
        </div>
        <div class='footer'>
            {company.CompanyName} | Musaffah 32, Abu Dhabi, United Arab Emirates<br/>
            License: {company.TradeLicenseNumber} | +971 55 962 0032 | admin@magnavoltuae.com
        </div>
    </div>
</body>
</html>";
    }
}
