using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Notifications.Templates;

public static class QuotationEmailTemplate
{
    public static string BuildHtmlBody(Quotation quotation, Company company, string? customNotes)
    {
        var customer = quotation.ServiceRequest.Customer;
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
        .grand-total {{ font-size: 18px; font-weight: bold; color: #1D293B; text-align: right; margin-top: 10px; }}
        .footer {{ background-color: #F8FAFC; border-top: 1px solid #E2E8F0; padding: 15px; text-align: center; font-size: 12px; color: #64748B; }}
    </style>
</head>
<body>
    <div class='container'>
        <div class='header'>
            <h1>{company.CompanyName}</h1>
            <p>Commercial Quotation — {quotation.QuotationNumber}</p>
        </div>
        <div class='content'>
            <p>Dear <strong>{customerName}</strong>,</p>
            <p>Thank you for choosing MAGNAVOLT Technical Services. Please find attached your formal commercial quotation <strong>{quotation.QuotationNumber}</strong> for service request reference <strong>{quotation.ServiceRequest.ReferenceCode}</strong>.</p>
            
            {notesBlock}

            <div class='summary-card'>
                <table>
                    <tr><td><strong>Quotation Ref:</strong></td><td align='right'>{quotation.QuotationNumber}</td></tr>
                    <tr><td><strong>Service Ticket:</strong></td><td align='right'>{quotation.ServiceRequest.ReferenceCode}</td></tr>
                    <tr><td><strong>Date:</strong></td><td align='right'>{quotation.CreatedAt:yyyy-MM-dd}</td></tr>
                    <tr><td><strong>Subtotal:</strong></td><td align='right'>{quotation.Subtotal:N2} AED</td></tr>
                    <tr><td><strong>Grand Total:</strong></td><td align='right'><strong>{quotation.GrandTotal:N2} AED</strong></td></tr>
                </table>
            </div>

            <p>The detailed PDF document is attached to this email for your review and approval. Please reply to this email or contact us if you have any questions.</p>
            <p>Best regards,<br/><strong>MAGNAVOLT Commercial Team</strong></p>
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
