using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Pdf;

public class InvoicePdfDocument : IDocument
{
    private readonly Invoice _invoice;
    private readonly Company _primaryCompany;

    public InvoicePdfDocument(Invoice invoice, Company primaryCompany)
    {
        _invoice = invoice;
        _primaryCompany = primaryCompany;
    }

    public DocumentMetadata GetMetadata() => DocumentMetadata.Default;

    public void Compose(IDocumentContainer container)
    {
        container.Page(page =>
        {
            page.Size(PageSizes.A4);
            page.Margin(28);
            page.DefaultTextStyle(x => x.FontFamily("Arial").FontSize(8.5f));

            // Header
            page.Header().Element(c =>
            {
                var isPaid = _invoice.Status == Magnavolt.Core.Enums.InvoiceStatus.Paid;
                var subTitle = $"Status: {_invoice.Status}  |  Payment Status: {(isPaid ? "PAID IN FULL" : "UNPAID / PENDING")}";
                PdfSharedComponents.ComposeHeader(c, _primaryCompany, "COMMERCIAL INVOICE", _invoice.InvoiceNumber, subTitle, _invoice.IssuedAt);
            });

            // Content Body
            page.Content().PaddingVertical(8).Column(column =>
            {
                var customer = _invoice.Quotation.ServiceRequest.Customer;
                var customerName = $"{customer.FirstName} {customer.LastName}";
                var companyName = customer.Company?.CompanyName;
                var customerTrn = customer.Company?.TrnNumber;
                var dueDate = _invoice.IssuedAt.AddDays(30);

                // Bill-To & Reference Details Box
                column.Item().Element(c => PdfSharedComponents.ComposeBillTo(
                    c,
                    customerName,
                    companyName,
                    customer.Phone,
                    customer.Email,
                    _invoice.Quotation.ServiceRequest.ReferenceCode,
                    _invoice.Quotation.QuotationNumber,
                    _invoice.PaymentTerms ?? "Net 30 Days",
                    customerTrn,
                    "R0 Commercial Invoice",
                    dueDate
                ));

                // Project Remarks & Scope of Work
                column.Item().Element(c => PdfSharedComponents.ComposeProjectRemarks(
                    c,
                    "Senior Engineering Specialist",
                    "Completed Execution",
                    _invoice.Quotation.ServiceRequest.ProblemDescription,
                    "90 Days Commercial Warranty Valid"
                ));

                // Line Items Table
                column.Item().PaddingTop(8).Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(25);  // #
                        columns.RelativeColumn(5);  // Description / Scope of Work
                        columns.ConstantColumn(45);  // Qty
                        columns.ConstantColumn(75);  // Unit Price (AED)
                        columns.ConstantColumn(85);  // Total (AED)
                    });

                    // Table Header
                    table.Header(header =>
                    {
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("#").Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Description / Scope of Work").Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Qty").Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Unit Price (AED)").Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Total (AED)").Bold().FontColor(Colors.White);
                    });

                    // Rows
                    var index = 1;
                    foreach (var item in _invoice.Items)
                    {
                        var bg = index % 2 == 0 ? PdfSharedComponents.LightBg : "#FFFFFF";

                        table.Cell().Background(bg).Padding(4).Text(index.ToString());
                        table.Cell().Background(bg).Padding(4).Text(item.ItemDescription);
                        table.Cell().Background(bg).Padding(4).AlignRight().Text(item.Quantity.ToString());
                        table.Cell().Background(bg).Padding(4).AlignRight().Text($"{item.UnitPrice:N2}");
                        table.Cell().Background(bg).Padding(4).AlignRight().Text($"{item.TotalPrice:N2}");

                        index++;
                    }
                });

                // Totals & Paid / Balance Outstanding
                var discountAmount = _invoice.Subtotal - _invoice.GrandTotal;
                var isPaidFull = _invoice.Status == Magnavolt.Core.Enums.InvoiceStatus.Paid;
                var paidAmount = isPaidFull ? _invoice.GrandTotal : 0m;
                column.Item().PaddingTop(8).Element(c => PdfSharedComponents.ComposeTotals(c, _invoice.Subtotal, discountAmount > 0 ? discountAmount : 0, _invoice.GrandTotal, paidAmount));

                // Payment Remittance Box
                var trnStr = !string.IsNullOrWhiteSpace(_primaryCompany.TrnNumber) ? _primaryCompany.TrnNumber : "100492817200003";
                column.Item().Element(c => PdfSharedComponents.ComposePaymentRemittance(c, _primaryCompany.CompanyName, trnStr));

                // Signature Area
                column.Item().Element(c => PdfSharedComponents.ComposeSignatureArea(c, _primaryCompany.CompanyName));
            });

            // Footer
            page.Footer().Element(PdfSharedComponents.ComposeFooter);
        });
    }
}

