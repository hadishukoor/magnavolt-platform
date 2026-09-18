using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Application.Pdf;
using System.Linq;

namespace Magnavolt.Infrastructure.Pdf;

public class QuotationPdfDocument : IDocument
{
    private readonly QuotationPdfViewModel _vm;

    public QuotationPdfDocument(QuotationPdfViewModel viewModel)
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
            page.DefaultTextStyle(x => x.FontFamily("Noto Sans").Fallback(f => f.FontFamily("Noto Sans Arabic")).FontSize(8.5f));

            // Header
            page.Header().Element(c =>
            {
                var docTitle = _vm.IsCommercialQuotation ? "COMMERCIAL QUOTATION" : "COMMERCIAL REPAIR & SERVICE QUOTATION";
                PdfSharedComponents.ComposeHeader(
                    c,
                    _vm.CompanyName,
                    _vm.CompanyAddress,
                    _vm.TradeLicenseNumber,
                    _vm.CompanyTrn,
                    docTitle,
                    _vm.QuotationNumber,
                    _vm.IssueDate,
                    _vm.RevisionText,
                    dateOfSupply: null,
                    logoUrl: _vm.LogoUrl
                );
            });

            // Content Body
            page.Content().PaddingVertical(6).Column(column =>
            {
                if (_vm.IsCommercialQuotation)
                {
                    // Commercial Customer Details Box
                    column.Item().Element(c => PdfSharedComponents.ComposeCommercialBillTo(
                        c,
                        _vm.CustomerName,
                        _vm.ClientCompanyName,
                        _vm.CustomerPhone,
                        _vm.CustomerEmail,
                        _vm.CustomerReference,
                        _vm.QuotationNumber,
                        _vm.ServiceAddress,
                        _vm.ValidUntil
                    ));

                    // Commercial Proposal Title Banner (if provided)
                    var proposalTitle = !string.IsNullOrWhiteSpace(_vm.ProjectName) ? _vm.ProjectName : _vm.ScopeSummary;
                    if (!string.IsNullOrWhiteSpace(proposalTitle) || !string.IsNullOrWhiteSpace(_vm.AttentionTo))
                    {
                        column.Item().PaddingTop(4)
                            .CornerRadius(8)
                            .Background(PdfSharedComponents.LightBg)
                            .Border(1)
                            .BorderColor(PdfSharedComponents.BorderColor)
                            .Padding(8)
                            .Row(r =>
                            {
                                if (!string.IsNullOrWhiteSpace(proposalTitle))
                                {
                                    r.RelativeItem().Column(pc =>
                                    {
                                        pc.Item().Text("QUOTATION / PROPOSAL TITLE").FontSize(6.5f).Bold().FontColor(PdfSharedComponents.MicroLabelColor);
                                        pc.Item().PaddingTop(1).Text(proposalTitle).FontSize(8.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                                    });
                                }
                                if (!string.IsNullOrWhiteSpace(_vm.AttentionTo))
                                {
                                    r.RelativeItem().Column(pc =>
                                    {
                                        pc.Item().Text("ATTENTION TO").FontSize(6.5f).Bold().FontColor(PdfSharedComponents.MicroLabelColor);
                                        pc.Item().PaddingTop(1).Text(_vm.AttentionTo).FontSize(8.5f).SemiBold().FontColor(PdfSharedComponents.DarkGray);
                                    });
                                }
                            });
                    }

                    // Commercial Line Items Table
                    column.Item().PaddingTop(6).Column(eqCol =>
                    {
                        eqCol.Item().PaddingBottom(3).Row(r =>
                        {
                            r.RelativeItem().Text("COMMERCIAL ITEMS & PRICING SCHEDULE")
                                .FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                            r.RelativeItem().AlignRight().Text($"Subtotal: {_vm.SubtotalAed:N2} AED")
                                .FontSize(7.5f).SemiBold().FontColor(PdfSharedComponents.DarkGray);
                        });

                        eqCol.Item().Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.ConstantColumn(25);  // #
                                columns.RelativeColumn(5);  // Item Name, Brand/Model & Description
                                columns.ConstantColumn(35);  // Unit
                                columns.ConstantColumn(35);  // Qty
                                columns.ConstantColumn(65);  // Unit Price (AED)
                                columns.ConstantColumn(70);  // Total (AED)
                            });

                            // Table Header
                            table.Header(header =>
                            {
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignCenter().Text("#").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).Text("ITEM SPECIFICATION / MODEL / BRAND").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignCenter().Text("UNIT").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignCenter().Text("QTY").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignRight().Text("UNIT (AED)").Bold().FontColor(Colors.White);
                                header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignRight().Text("TOTAL (AED)").Bold().FontColor(Colors.White);
                            });

                            var idx = 1;
                            foreach (var item in _vm.Items)
                            {
                                var bg = idx % 2 == 0 ? PdfSharedComponents.LightBg : "#FFFFFF";

                                table.Cell().Background(bg).Padding(4).AlignCenter().Text(idx.ToString());
                                table.Cell().Background(bg).Padding(4).Column(ic =>
                                {
                                    var title = !string.IsNullOrWhiteSpace(item.ItemName) ? item.ItemName : item.ItemDescription;
                                    var specs = new[] { item.Brand, item.Model }.Where(s => !string.IsNullOrWhiteSpace(s)).ToList();
                                    var specText = specs.Any() ? $" [{string.Join(" / ", specs)}]" : string.Empty;

                                    ic.Item().Text($"{title}{specText}").Bold().FontSize(8f).FontColor(PdfSharedComponents.NavyColor);
                                    if (!string.IsNullOrWhiteSpace(item.ItemName) && !string.IsNullOrWhiteSpace(item.ItemDescription) && item.ItemName != item.ItemDescription)
                                    {
                                        ic.Item().Text(item.ItemDescription).FontSize(7f).FontColor(PdfSharedComponents.MutedGray);
                                    }
                                });
                                table.Cell().Background(bg).Padding(4).AlignCenter().Text(!string.IsNullOrWhiteSpace(item.Unit) ? item.Unit : "PCS");
                                table.Cell().Background(bg).Padding(4).AlignCenter().Text((item.Quantity ?? 1).ToString());
                                table.Cell().Background(bg).Padding(4).AlignRight().Text($"{item.UnitPriceAed ?? item.TotalPriceAed:N2}");
                                table.Cell().Background(bg).Padding(4).AlignRight().Text($"{item.TotalPriceAed:N2}");
                                idx++;
                            }
                        });
                    });

                    // Commercial Totals (Clean, VAT-free)
                    column.Item().PaddingTop(6).Element(c => PdfSharedComponents.ComposeCommercialQuotationTotals(
                        c,
                        _vm.SubtotalAed,
                        _vm.DiscountAmountAed,
                        _vm.GrandTotalAed
                    ));
                }
                else
                {
                    // Bill-To & Reference Details Box (Service Quotation)
                    column.Item().Element(c => PdfSharedComponents.ComposeBillTo(
                        c,
                        _vm.CustomerName,
                        _vm.ClientCompanyName,
                        _vm.CustomerPhone,
                        _vm.CustomerEmail,
                        !string.IsNullOrWhiteSpace(_vm.CustomerReference) ? _vm.CustomerReference : _vm.ServiceTicketRef,
                        _vm.QuotationNumber,
                        _vm.PaymentTerms,
                        _vm.ClientTrn,
                        _vm.ServiceAddress,
                        _vm.ValidUntil,
                        null,
                        isInvoice: false,
                        assignedSpecialist: _vm.LeadEngineerName
                    ));

                    // Project Remarks & Scope of Work (Service Quotation)
                    column.Item().Element(c => PdfSharedComponents.ComposeProjectRemarks(
                        c,
                        _vm.LeadEngineerName,
                        _vm.EstimatedDuration,
                        _vm.ScopeSummary,
                        _vm.DiagnosticFindings,
                        _vm.RecommendedScope,
                        _vm.WarrantyFormatted
                    ));

                    var parts = _vm.Items.Where(i => !i.IsLabor).ToList();
                    var laborItems = _vm.Items.Where(i => i.IsLabor).ToList();

                    // Spare Parts Table (if any)
                    if (parts.Any())
                    {
                        var partsSubtotal = _vm.SparePartsSubtotalAed > 0 ? _vm.SparePartsSubtotalAed : parts.Sum(p => p.TotalPriceAed);

                        column.Item().PaddingTop(6).Column(pCol =>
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
                                    header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignCenter().Text("#").Bold().FontColor(Colors.White);
                                    header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).Text("PART DESCRIPTION / SKU").Bold().FontColor(Colors.White);
                                    header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignCenter().Text("QTY").Bold().FontColor(Colors.White);
                                    header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignRight().Text("UNIT PRICE (AED)").Bold().FontColor(Colors.White);
                                    header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignRight().Text("TOTAL (AED)").Bold().FontColor(Colors.White);
                                });

                                var idx = 1;
                                foreach (var item in parts)
                                {
                                    var bg = idx % 2 == 0 ? PdfSharedComponents.LightBg : "#FFFFFF";

                                    table.Cell().Background(bg).Padding(4).AlignCenter().Text(idx.ToString());
                                    table.Cell().Background(bg).Padding(4).Text(item.ItemDescription).FontColor(PdfSharedComponents.NavyColor);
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

                        column.Item().PaddingTop(6).Column(lCol =>
                        {
                            lCol.Item().PaddingBottom(3).Row(r =>
                            {
                                r.RelativeItem().Text("LABOR & TECHNICAL SERVICE CHARGES")
                                    .FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                                r.RelativeItem().AlignRight().Text($"Labor Subtotal: {laborSubtotal:N2} AED")
                                    .FontSize(7.5f).SemiBold().FontColor(PdfSharedComponents.DarkGray);
                            });

                            lCol.Item().Table(table =>
                            {
                                table.ColumnsDefinition(columns =>
                                {
                                    columns.ConstantColumn(25);  // #
                                    columns.RelativeColumn(7);  // Description / Scope of Work
                                    columns.ConstantColumn(120); // Charge Amount (AED)
                                });

                                // Table Header
                                table.Header(header =>
                                {
                                    header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignCenter().Text("#").Bold().FontColor(Colors.White);
                                    header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).Text("SCOPE OF WORK / SERVICE DESCRIPTION").Bold().FontColor(Colors.White);
                                    header.Cell().Background(PdfSharedComponents.NavyColor).Padding(5).AlignRight().Text("SERVICE CHARGE (AED)").Bold().FontColor(Colors.White);
                                });

                                var idx = 1;
                                foreach (var item in laborItems)
                                {
                                    var bg = idx % 2 == 0 ? PdfSharedComponents.LightBg : "#FFFFFF";

                                    table.Cell().Background(bg).Padding(4).AlignCenter().Text(idx.ToString());
                                    table.Cell().Background(bg).Padding(4).Text(item.ItemDescription).FontColor(PdfSharedComponents.NavyColor);
                                    table.Cell().Background(bg).Padding(4).AlignRight().Text($"{item.TotalPriceAed:N2}");
                                    idx++;
                                }
                            });
                        });
                    }

                    // Server-Authoritative Commercial Totals (Service Quotation)
                    column.Item().PaddingTop(6).Element(c => PdfSharedComponents.ComposeCommercialTotals(
                        c,
                        _vm.SubtotalAed,
                        _vm.DiscountAmountAed,
                        _vm.TaxableSubtotalAed,
                        _vm.IsVatApplied,
                        _vm.VatRate,
                        _vm.VatAmountAed,
                        _vm.GrandTotalAed,
                        0m,
                        0m,
                        isInvoice: false,
                        sparePartsSubtotal: _vm.SparePartsSubtotalAed,
                        laborSubtotal: _vm.LaborSubtotalAed
                    ));
                }

                // Official MAGNAVOLT Bank Remittance Details
                if (_vm.HasBankConfigured && !string.IsNullOrWhiteSpace(_vm.Iban))
                {
                    column.Item().Element(c => PdfSharedComponents.ComposePaymentRemittance(
                        c,
                        _vm.BankName,
                        _vm.BankAccountName,
                        _vm.BankAccountNumber,
                        _vm.Iban,
                        _vm.Currency,
                        _vm.BankBranch,
                        _vm.SwiftCode
                    ));
                }

                // Signature section naturally consumes remaining vertical space and aligns toward the bottom
                column.Item().ExtendVertical().AlignBottom().Element(c => PdfSharedComponents.ComposeSignatureArea(
                    c,
                    _vm.PreparedByName,
                    _vm.PreparedByRole,
                    _vm.ApprovedByName,
                    _vm.ApprovedByRole,
                    isInvoice: false
                ));
            });

            // Footer
            page.Footer().Element(c => PdfSharedComponents.ComposeFooter(c, _vm.CompanyName, _vm.CompanyAddress));
        });
    }
}
