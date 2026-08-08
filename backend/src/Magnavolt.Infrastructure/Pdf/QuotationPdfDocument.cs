using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Pdf;

public class QuotationPdfDocument : IDocument
{
    private readonly Quotation _quotation;
    private readonly Company _primaryCompany;

    public QuotationPdfDocument(Quotation quotation, Company primaryCompany)
    {
        _quotation = quotation;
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
                var subTitle = $"Status: {_quotation.Status}";
                PdfSharedComponents.ComposeHeader(c, _primaryCompany, "COMMERCIAL QUOTATION", _quotation.QuotationNumber, subTitle, _quotation.CreatedAt);
            });

            // Content Body
            page.Content().PaddingVertical(8).Column(column =>
            {
                var customer = _quotation.ServiceRequest.Customer;
                var customerName = $"{customer.FirstName} {customer.LastName}";
                var companyName = customer.Company?.CompanyName;
                var customerTrn = customer.Company?.TrnNumber;
                var validityDate = _quotation.CreatedAt.AddDays(30);

                // Bill-To & Reference Details Box
                column.Item().Element(c => PdfSharedComponents.ComposeBillTo(
                    c,
                    customerName,
                    companyName,
                    customer.Phone,
                    customer.Email,
                    _quotation.ServiceRequest.ReferenceCode,
                    _quotation.QuotationNumber,
                    "Net 30 Days (On Approved Credit)",
                    customerTrn,
                    "R0 Initial Issue",
                    validityDate
                ));

                // Project Remarks & Scope of Work
                column.Item().Element(c => PdfSharedComponents.ComposeProjectRemarks(
                    c,
                    "Senior Engineering Specialist",
                    "1 - 2 Days On-Site",
                    _quotation.ServiceRequest.ProblemDescription,
                    "90 Days Warranty on OEM spare parts & labor"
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
                    foreach (var item in _quotation.Items)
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

                // Totals
                var discountAmount = _quotation.Subtotal - _quotation.GrandTotal;
                column.Item().PaddingTop(8).Element(c => PdfSharedComponents.ComposeTotals(c, _quotation.Subtotal, discountAmount > 0 ? discountAmount : 0, _quotation.GrandTotal));

                // Signature Area
                column.Item().Element(c => PdfSharedComponents.ComposeSignatureArea(c, _primaryCompany.CompanyName));
            });

            // Footer
            page.Footer().Element(PdfSharedComponents.ComposeFooter);
        });
    }
}

