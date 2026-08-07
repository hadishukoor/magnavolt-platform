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
            page.Margin(30);
            page.DefaultTextStyle(x => x.FontFamily("Arial").FontSize(9));

            // Header
            page.Header().Element(c =>
            {
                var subTitle = $"Status: {_quotation.Status}";
                PdfSharedComponents.ComposeHeader(c, _primaryCompany, "COMMERCIAL QUOTATION", _quotation.QuotationNumber, subTitle, _quotation.CreatedAt);
            });

            // Content Body
            page.Content().PaddingVertical(10).Column(column =>
            {
                var customer = _quotation.ServiceRequest.Customer;
                var customerName = $"{customer.FirstName} {customer.LastName}";
                var companyName = customer.Company?.CompanyName;

                // Bill-To & Reference Details Box
                column.Item().Element(c => PdfSharedComponents.ComposeBillTo(c, customerName, companyName, customer.Phone, customer.Email, _quotation.ServiceRequest.ReferenceCode));

                // Line Items Table
                column.Item().PaddingTop(10).Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(30);  // #
                        columns.RelativeColumn(5);  // Description
                        columns.ConstantColumn(50);  // Qty
                        columns.ConstantColumn(80);  // Unit Price
                        columns.ConstantColumn(90);  // Total Price
                    });

                    // Table Header
                    table.Header(header =>
                    {
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).Text("#").Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).Text("Item Description").Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignRight().Text("Qty").Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignRight().Text("Unit Price").Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignRight().Text("Total (AED)").Bold().FontColor(Colors.White);
                    });

                    // Rows
                    var index = 1;
                    foreach (var item in _quotation.Items)
                    {
                        var bg = index % 2 == 0 ? PdfSharedComponents.LightBg : "#FFFFFF";

                        table.Cell().Background(bg).Padding(5).Text(index.ToString());
                        table.Cell().Background(bg).Padding(5).Text(item.ItemDescription);
                        table.Cell().Background(bg).Padding(5).AlignRight().Text(item.Quantity.ToString());
                        table.Cell().Background(bg).Padding(5).AlignRight().Text($"{item.UnitPrice:N2}");
                        table.Cell().Background(bg).Padding(5).AlignRight().Text($"{item.TotalPrice:N2}");

                        index++;
                    }
                });

                // Totals
                var discountAmount = _quotation.Subtotal - _quotation.GrandTotal;
                column.Item().PaddingTop(10).Element(c => PdfSharedComponents.ComposeTotals(c, _quotation.Subtotal, discountAmount > 0 ? discountAmount : 0, _quotation.GrandTotal));

                // Signature Area
                column.Item().Element(c => PdfSharedComponents.ComposeSignatureArea(c, _primaryCompany.CompanyName));
            });

            // Footer
            page.Footer().Element(PdfSharedComponents.ComposeFooter);
        });
    }
}
