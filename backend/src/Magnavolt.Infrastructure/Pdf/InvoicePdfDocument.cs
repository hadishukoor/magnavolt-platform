using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Application.Pdf;

namespace Magnavolt.Infrastructure.Pdf;

public class InvoicePdfDocument : IDocument
{
    private readonly InvoicePdfViewModel _vm;

    public InvoicePdfDocument(InvoicePdfViewModel viewModel)
    {
        _vm = viewModel;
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
                PdfSharedComponents.ComposeHeader(
                    c,
                    _vm.CompanyName,
                    _vm.CompanyAddress,
                    _vm.TradeLicenseNumber,
                    _vm.CompanyTrn,
                    "COMMERCIAL INVOICE",
                    _vm.InvoiceNumber,
                    _vm.IssuedAt
                );
            });

            // Content Body
            page.Content().PaddingVertical(8).Column(column =>
            {
                // Bill-To & Reference Details Box
                column.Item().Element(c => PdfSharedComponents.ComposeBillTo(
                    c,
                    _vm.CustomerName,
                    _vm.ClientCompanyName,
                    _vm.CustomerPhone,
                    _vm.CustomerEmail,
                    _vm.ServiceTicketRef,
                    _vm.LinkedQuotationRef,
                    _vm.PaymentTerms,
                    _vm.ClientTrn,
                    "R0 Commercial Invoice",
                    _vm.DueDate
                ));

                // Project Remarks & Scope of Work
                column.Item().Element(c => PdfSharedComponents.ComposeProjectRemarks(
                    c,
                    _vm.LeadEngineerName,
                    _vm.EstimatedDuration,
                    _vm.ScopeSummary,
                    _vm.WarrantyFormatted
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
                    foreach (var item in _vm.Items)
                    {
                        var bg = item.Index % 2 == 0 ? PdfSharedComponents.LightBg : "#FFFFFF";

                        table.Cell().Background(bg).Padding(4).Text(item.Index.ToString());
                        table.Cell().Background(bg).Padding(4).Text(item.ItemDescription);
                        table.Cell().Background(bg).Padding(4).AlignRight().Text(item.Quantity.ToString());
                        table.Cell().Background(bg).Padding(4).AlignRight().Text($"{item.UnitPriceAed:N2}");
                        table.Cell().Background(bg).Padding(4).AlignRight().Text($"{item.TotalPriceAed:N2}");
                    }
                });

                // Totals & Paid / Balance Outstanding
                column.Item().PaddingTop(8).Element(c => PdfSharedComponents.ComposeTotals(c, _vm.SubtotalAed, _vm.DiscountAmountAed, _vm.GrandTotalAed, _vm.PaidAmountAed));

                // Payment Remittance Box (Dynamic Bank Settings / Override)
                column.Item().Element(c => PdfSharedComponents.ComposePaymentRemittance(c, _vm.CompanyName, _vm.BankName, _vm.BankAccountName, _vm.Iban, _vm.SwiftCode));

                // Signature Area
                column.Item().Element(c => PdfSharedComponents.ComposeSignatureArea(c, _vm.PreparedByName, _vm.PreparedByRole, _vm.ReviewedByName, _vm.ReviewedByRole, _vm.ApprovedByName, _vm.ApprovedByRole));
            });

            // Footer
            page.Footer().Element(c => PdfSharedComponents.ComposeFooter(c, _vm.CompanyName, _vm.CompanyAddress));
        });
    }
}
