using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Application.Financial;
using System;
using System.Collections.Generic;
using System.Linq;

namespace Magnavolt.Infrastructure.Pdf;

public class PaymentHistoryPdfDocument : IDocument
{
    private readonly CustomerFinancialAccountDto _account;
    private readonly List<PaymentHistoryReportItemDto> _payments;
    private readonly string _companyName;
    private readonly string _companyAddress;
    private readonly string _tradeLicenseNumber;
    private readonly string _trnNumber;

    public PaymentHistoryPdfDocument(
        CustomerFinancialAccountDto account,
        List<PaymentHistoryReportItemDto> payments,
        string companyName = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
        string companyAddress = "Musaffah 32, Abu Dhabi, United Arab Emirates",
        string tradeLicenseNumber = "CN-6650361",
        string trnNumber = "100293847500003")
    {
        _account = account;
        _payments = payments;
        _companyName = companyName;
        _companyAddress = companyAddress;
        _tradeLicenseNumber = tradeLicenseNumber;
        _trnNumber = trnNumber;
    }

    public DocumentMetadata GetMetadata() => DocumentMetadata.Default;

    public void Compose(IDocumentContainer container)
    {
        container.Page(page =>
        {
            page.Size(PageSizes.A4);
            page.Margin(28);
            page.DefaultTextStyle(x => x.FontFamily("Noto Sans").Fallback(f => f.FontFamily("Noto Sans Arabic")).FontSize(8f));

            page.Header().Element(c =>
            {
                PdfSharedComponents.ComposeHeader(
                    c,
                    _companyName,
                    _companyAddress,
                    _tradeLicenseNumber,
                    _trnNumber,
                    "PAYMENT & REMITTANCE STATEMENT",
                    $"PAY-{_account.AccountId:D4}-{DateTime.UtcNow:yyyyMMdd}",
                    DateTime.UtcNow,
                    "CLEARED"
                );
            });

            page.Content().PaddingVertical(6).Column(col =>
            {
                // Account Summary
                col.Item().PaddingBottom(6).Border(1).BorderColor(PdfSharedComponents.BorderColor).CornerRadius(4).Background(PdfSharedComponents.LightBg).Padding(8).Row(row =>
                {
                    row.RelativeItem(6).Column(c =>
                    {
                        c.Item().Text("CUSTOMER ACCOUNT:").FontSize(7f).Bold().FontColor(PdfSharedComponents.MutedGray);
                        c.Item().Text(_account.AccountName).FontSize(10f).ExtraBold().FontColor(PdfSharedComponents.NavyColor);
                    });

                    row.RelativeItem(4).Column(c =>
                    {
                        c.Item().Text("TOTAL PAYMENTS CLEARED:").FontSize(7f).Bold().FontColor(PdfSharedComponents.MutedGray);
                        c.Item().Text($"AED {_payments.Sum(p => p.AmountAed):N2}").FontSize(11f).ExtraBold().FontColor("#047857");
                        c.Item().Text($"Total Receipts: {_payments.Count}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                    });
                });

                // Payments Table
                col.Item().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(65); // Date
                        columns.ConstantColumn(80); // Receipt Ref
                        columns.ConstantColumn(80); // Method
                        columns.ConstantColumn(85); // Invoice Ref
                        columns.RelativeColumn(4);  // Bank Ref / Notes
                        columns.ConstantColumn(75); // Amount
                    });

                    table.Header(header =>
                    {
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Date").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Receipt #").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Method").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Invoice").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Reference / Notes").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Amount (AED)").FontSize(7f).Bold().FontColor(Colors.White);
                    });

                    int rowIndex = 0;
                    foreach (var pmt in _payments)
                    {
                        var rowBg = rowIndex % 2 == 0 ? "#FFFFFF" : PdfSharedComponents.LightBg;
                        rowIndex++;

                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text($"{pmt.PaymentDate:dd/MM/yyyy}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(pmt.ReceiptOrReference).FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(pmt.PaymentMethod).FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(pmt.InvoiceNumber ?? "Advance").FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(pmt.PaymentReference ?? pmt.Notes ?? "-").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).AlignRight().Text($"{pmt.AmountAed:N2}").FontSize(7.5f).Bold().FontColor("#047857");
                    }
                });
            });

            page.Footer().Element(f =>
            {
                f.Row(r =>
                {
                    r.RelativeItem().Text("MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Remittance Record").FontSize(6.5f).FontColor(PdfSharedComponents.MutedGray);
                    r.AutoItem().Text(t =>
                    {
                        t.Span("Page ").FontSize(6.5f).FontColor(PdfSharedComponents.MutedGray);
                        t.CurrentPageNumber().FontSize(6.5f).FontColor(PdfSharedComponents.MutedGray);
                        t.Span(" of ").FontSize(6.5f).FontColor(PdfSharedComponents.MutedGray);
                        t.TotalPages().FontSize(6.5f).FontColor(PdfSharedComponents.MutedGray);
                    });
                });
            });
        });
    }
}
