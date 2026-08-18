using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Application.Pdf;
using System.Linq;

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

            var docTitle = "TAX INVOICE";

            // Header
            page.Header().Element(c =>
            {
                PdfSharedComponents.ComposeHeader(
                    c,
                    _vm.CompanyName,
                    _vm.CompanyAddress,
                    _vm.TradeLicenseNumber,
                    _vm.CompanyTrn,
                    docTitle,
                    _vm.InvoiceNumber,
                    _vm.IssuedAt,
                    _vm.InvoiceStatusText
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
                    _vm.ServiceAddress,
                    _vm.DueDate,
                    _vm.DateOfSupply,
                    isInvoice: true
                ));

                // Project Remarks & Scope of Work
                column.Item().Element(c => PdfSharedComponents.ComposeProjectRemarks(
                    c,
                    _vm.LeadEngineerName,
                    _vm.EstimatedDuration,
                    _vm.ScopeSummary,
                    null,
                    null,
                    _vm.WarrantyFormatted
                ));

                var parts = _vm.Items.Where(i => !i.IsLabor).ToList();
                var laborItems = _vm.Items.Where(i => i.IsLabor).ToList();

                // Spare Parts Table (if any)
                if (parts.Any())
                {
                    column.Item().PaddingTop(8).Column(pCol =>
                    {
                        pCol.Item().PaddingBottom(2).Text("REPLACEMENT SPARE PARTS & HARDWARE").FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        pCol.Item().Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.ConstantColumn(25);  // #
                                columns.RelativeColumn(5);  // Description / Part Name & SKU
                                columns.ConstantColumn(40);  // Qty
                                columns.ConstantColumn(70);  // Unit Price (AED)
                                columns.ConstantColumn(80);  // Total (AED)
                            });

                            // Table Header
                            table.Header(header =>
                            {
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("#").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Spare Part Description / SKU").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Qty").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Unit Price (AED)").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Total (AED)").Bold().FontColor(Colors.White);
                            });

                            var idx = 1;
                            foreach (var item in parts)
                            {
                                var bg = idx % 2 == 0 ? PdfSharedComponents.LightBg : "#FFFFFF";

                                table.Cell().Background(bg).Padding(4).Text(idx.ToString());
                                table.Cell().Background(bg).Padding(4).Text(item.ItemDescription);
                                table.Cell().Background(bg).Padding(4).AlignRight().Text((item.Quantity ?? 1).ToString());
                                table.Cell().Background(bg).Padding(4).AlignRight().Text($"{item.UnitPriceAed ?? item.TotalPriceAed:N2}");
                                table.Cell().Background(bg).Padding(4).AlignRight().Text($"{item.TotalPriceAed:N2}");
                                idx++;
                            }
                        });
                    });
                }

                // Labor / Service Charges Table (if any)
                if (laborItems.Any())
                {
                    column.Item().PaddingTop(8).Column(lCol =>
                    {
                        lCol.Item().PaddingBottom(2).Text("SERVICES & TECHNICAL LABOR CHARGES").FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        lCol.Item().Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.ConstantColumn(25);  // #
                                columns.RelativeColumn(7);  // Scope Description
                                columns.ConstantColumn(120); // Amount (AED)
                            });

                            // Table Header
                            table.Header(header =>
                            {
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("#").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Service / Work Scope Description").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Service Charge (AED)").Bold().FontColor(Colors.White);
                            });

                            var idx = 1;
                            foreach (var item in laborItems)
                            {
                                var bg = idx % 2 == 0 ? PdfSharedComponents.LightBg : "#FFFFFF";

                                table.Cell().Background(bg).Padding(4).Text(idx.ToString());
                                table.Cell().Background(bg).Padding(4).Text(item.ItemDescription);
                                table.Cell().Background(bg).Padding(4).AlignRight().Text($"{item.TotalPriceAed:N2}");
                                idx++;
                            }
                        });
                    });
                }

                // Server-Authoritative Commercial Totals & Settlement / Outstanding Balance
                column.Item().PaddingTop(8).Element(c => PdfSharedComponents.ComposeCommercialTotals(
                    c,
                    _vm.SubtotalAed,
                    _vm.DiscountAmountAed,
                    _vm.TaxableSubtotalAed,
                    _vm.IsVatApplied,
                    _vm.VatRate,
                    _vm.VatAmountAed,
                    _vm.GrandTotalAed,
                    _vm.PaidAmountAed,
                    _vm.BalanceDueAed,
                    isInvoice: true,
                    sparePartsSubtotal: _vm.SparePartsSubtotalAed,
                    laborSubtotal: _vm.LaborSubtotalAed
                ));

                // Paid Settlement Banner vs Bank Remittance
                if (_vm.IsPaid || _vm.PaidAmountAed > 0)
                {
                    column.Item().Element(c => PdfSharedComponents.ComposePaidReceiptBanner(
                        c,
                        _vm.PaymentMethod,
                        _vm.PaymentDate,
                        _vm.PaymentReference,
                        _vm.PaidAmountAed > 0 ? _vm.PaidAmountAed : _vm.GrandTotalAed
                    ));
                }

                if (!_vm.IsPaid && _vm.HasBankConfigured && !string.IsNullOrWhiteSpace(_vm.Iban))
                {
                    column.Item().Element(c => PdfSharedComponents.ComposePaymentRemittance(
                        c,
                        _vm.BankName,
                        _vm.BankAccountName,
                        _vm.Iban,
                        _vm.SwiftCode
                    ));
                }

                // Signature Area
                column.Item().Element(c => PdfSharedComponents.ComposeSignatureArea(
                    c,
                    _vm.PreparedByName,
                    _vm.PreparedByRole,
                    _vm.ReviewedByName,
                    _vm.ReviewedByRole,
                    _vm.ApprovedByName,
                    _vm.ApprovedByRole
                ));
            });

            // Footer
            page.Footer().Element(c => PdfSharedComponents.ComposeFooter(c, _vm.CompanyName, _vm.CompanyAddress));
        });
    }
}
