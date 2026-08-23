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
                    _vm.InvoiceStatusText,
                    _vm.DateOfSupply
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
                    isInvoice: true,
                    assignedSpecialist: _vm.LeadEngineerName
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
                    var partsSubtotal = _vm.SparePartsSubtotalAed > 0 ? _vm.SparePartsSubtotalAed : parts.Sum(p => p.TotalPriceAed);

                    column.Item().PaddingTop(8).Column(pCol =>
                    {
                        pCol.Item().PaddingBottom(3).Row(r =>
                        {
                            r.RelativeItem().Text("REPLACEMENT SPARE PARTS & HARDWARE (OEM & CUSTOM)")
                                .FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                            r.RelativeItem().AlignRight().Text($"Parts Subtotal: {partsSubtotal:N2} AED")
                                .FontSize(7.5f).SemiBold().FontColor(PdfSharedComponents.DarkGray);
                        });

                        pCol.Item().Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.ConstantColumn(25);  // #
                                columns.RelativeColumn(5);  // Description / Part Name & SKU
                                columns.ConstantColumn(40);  // Qty
                                columns.ConstantColumn(75);  // Unit Price (AED)
                                columns.ConstantColumn(80);  // Total (AED)
                            });

                            // Table Header
                            table.Header(header =>
                            {
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignCenter().Text("#").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("PART DESCRIPTION / SKU").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignCenter().Text("QTY").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("UNIT PRICE (AED)").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("TOTAL (AED)").Bold().FontColor(Colors.White);
                            });

                            var idx = 1;
                            foreach (var item in parts)
                            {
                                var bg = idx % 2 == 0 ? PdfSharedComponents.LightBg : "#FFFFFF";

                                table.Cell().Background(bg).Padding(4).AlignCenter().Text(idx.ToString());
                                table.Cell().Background(bg).Padding(4).Text(item.ItemDescription);
                                table.Cell().Background(bg).Padding(4).AlignCenter().Text((item.Quantity ?? 1).ToString());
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
                    var laborSubtotal = _vm.LaborSubtotalAed > 0 ? _vm.LaborSubtotalAed : laborItems.Sum(l => l.TotalPriceAed);

                    column.Item().PaddingTop(8).Column(lCol =>
                    {
                        lCol.Item().PaddingBottom(3).Row(r =>
                        {
                            lCol.Item().PaddingBottom(3).Row(rSub =>
                            {
                                rSub.RelativeItem().Text("LABOR & TECHNICAL SERVICE CHARGES")
                                    .FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                                rSub.RelativeItem().AlignRight().Text($"Labor Subtotal: {laborSubtotal:N2} AED")
                                    .FontSize(7.5f).SemiBold().FontColor(PdfSharedComponents.DarkGray);
                            });
                        });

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
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignCenter().Text("#").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("SCOPE OF WORK / SERVICE DESCRIPTION").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("SERVICE CHARGE (AED)").Bold().FontColor(Colors.White);
                            });

                            var idx = 1;
                            foreach (var item in laborItems)
                            {
                                var bg = idx % 2 == 0 ? PdfSharedComponents.LightBg : "#FFFFFF";

                                table.Cell().Background(bg).Padding(4).AlignCenter().Text(idx.ToString());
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
                        _vm.PaidAmountAed > 0 ? _vm.PaidAmountAed : _vm.GrandTotalAed,
                        isFullyPaid: _vm.BalanceDueAed <= 0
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
                    _vm.ApprovedByRole,
                    isInvoice: true
                ));
            });

            // Footer
            page.Footer().Element(c => PdfSharedComponents.ComposeFooter(c, _vm.CompanyName, _vm.CompanyAddress));
        });
    }
}
