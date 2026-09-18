using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Application.Financial;
using System;
using System.Collections.Generic;
using System.Linq;

namespace Magnavolt.Infrastructure.Pdf;

public class OutstandingInvoicesPdfDocument : IDocument
{
    private readonly CustomerFinancialAccountDto _account;
    private readonly List<OutstandingInvoiceReportItemDto> _invoices;
    private readonly string _companyName;
    private readonly string _companyAddress;
    private readonly string _tradeLicenseNumber;
    private readonly string _trnNumber;
    private readonly string _bankName;
    private readonly string _bankAccountName;
    private readonly string _iban;
    private readonly string _swiftCode;
    private readonly string _bankAccountNumber;
    private readonly string _bankBranch;
    private readonly string _currency;

    public OutstandingInvoicesPdfDocument(
        CustomerFinancialAccountDto account,
        List<OutstandingInvoiceReportItemDto> invoices,
        string companyName = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
        string companyAddress = "Musaffah 32, Abu Dhabi, United Arab Emirates",
        string tradeLicenseNumber = "CN-6650361",
        string trnNumber = "",
        string bankName = "RAK Bank",
        string bankAccountName = "Magnavolt Technical Services LLC - S.P.C",
        string iban = "AE100400000039375724001",
        string swiftCode = "",
        string bankAccountNumber = "0393735724001",
        string bankBranch = "Mussaffah, Abu Dhabi",
        string currency = "AED")
    {
        _account = account;
        _invoices = invoices;
        _companyName = companyName;
        _companyAddress = companyAddress;
        _tradeLicenseNumber = tradeLicenseNumber;
        _trnNumber = trnNumber;
        _bankName = bankName;
        _bankAccountName = bankAccountName;
        _iban = iban;
        _swiftCode = swiftCode;
        _bankAccountNumber = bankAccountNumber;
        _bankBranch = bankBranch;
        _currency = currency;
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
                    "OUTSTANDING INVOICES REPORT",
                    $"OIR-{_account.AccountId:D4}-{DateTime.UtcNow:yyyyMMdd}",
                    DateTime.UtcNow,
                    $"{_invoices.Count} PENDING"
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
                        if (!string.IsNullOrWhiteSpace(_account.TrnNumber))
                        {
                            c.Item().Text($"TRN: {_account.TrnNumber}").FontSize(7.5f).FontFamily("Courier").Bold().FontColor(PdfSharedComponents.NavyColor);
                        }
                    });

                    row.RelativeItem(4).Column(c =>
                    {
                        c.Item().Text("TOTAL OUTSTANDING:").FontSize(7f).Bold().FontColor(PdfSharedComponents.MutedGray);
                        c.Item().Text($"AED {_invoices.Sum(i => i.BalanceDueAed):N2}").FontSize(11f).ExtraBold().FontColor("#B91C1C");
                        c.Item().Text($"Pending Invoices: {_invoices.Count}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                    });
                });

                // Invoices Table
                col.Item().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(75); // Invoice No
                        columns.ConstantColumn(55); // Issue Date
                        columns.ConstantColumn(55); // Due Date
                        columns.ConstantColumn(55); // Overdue
                        columns.RelativeColumn(5);  // Scope & Job
                        columns.ConstantColumn(58); // Grand Total
                        columns.ConstantColumn(58); // Paid
                        columns.ConstantColumn(64); // Balance Due
                    });

                    table.Header(header =>
                    {
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Invoice #").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Issued").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Due Date").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Aging").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Job Reference / Scope").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Total (AED)").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Paid (AED)").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Balance (AED)").FontSize(7f).Bold().FontColor(Colors.White);
                    });

                    int rowIndex = 0;
                    foreach (var inv in _invoices)
                    {
                        var rowBg = rowIndex % 2 == 0 ? "#FFFFFF" : PdfSharedComponents.LightBg;
                        rowIndex++;

                        var overdueLabel = inv.DaysOverdue > 0 ? $"{inv.DaysOverdue}d Overdue" : "Current";
                        var overdueColor = inv.DaysOverdue > 0 ? "#B91C1C" : "#047857";

                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(inv.InvoiceNumber).FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text($"{inv.IssuedAt:dd/MM/yyyy}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text($"{inv.DueDate:dd/MM/yyyy}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(overdueLabel).FontSize(7f).Bold().FontColor(overdueColor);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(inv.JobReference != null ? $"{inv.JobReference} - {inv.ScopeSummary}" : inv.ScopeSummary ?? "Service").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).AlignRight().Text($"{inv.GrandTotalAed:N2}").FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).AlignRight().Text($"{inv.AmountPaidAed:N2}").FontSize(7.5f).FontColor("#047857");
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).AlignRight().Text($"{inv.BalanceDueAed:N2}").FontSize(7.5f).Bold().FontColor("#B91C1C");
                    }
                });

                // Bank Details
                col.Item().PaddingTop(10).Border(1).BorderColor(PdfSharedComponents.BorderColor).CornerRadius(4).Background(PdfSharedComponents.LightBg).Padding(6).Column(b =>
                {
                    b.Item().Text("BANK DETAILS FOR SETTLEMENT (UAE):").FontSize(7f).Bold().FontColor(PdfSharedComponents.NavyColor);
                    b.Item().Row(r =>
                    {
                        r.RelativeItem().Column(bc =>
                        {
                            bc.Item().Text($"Bank Name: {_bankName}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                            bc.Item().Text($"Account Name: {_bankAccountName}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                            if (!string.IsNullOrWhiteSpace(_bankBranch))
                            {
                                bc.Item().Text($"Branch: {_bankBranch}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                            }
                        });
                        r.RelativeItem().Column(bc =>
                        {
                            if (!string.IsNullOrWhiteSpace(_bankAccountNumber))
                            {
                                bc.Item().Text($"Account No: {_bankAccountNumber}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                            }
                            bc.Item().Text($"IBAN: {_iban}").FontSize(8f).FontFamily("Courier").Bold().FontColor(PdfSharedComponents.NavyColor);
                            if (!string.IsNullOrWhiteSpace(_currency))
                            {
                                bc.Item().Text($"Currency: {_currency}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                            }
                            if (!string.IsNullOrWhiteSpace(_swiftCode))
                            {
                                bc.Item().Text($"SWIFT: {_swiftCode}").FontSize(7.5f).FontFamily("Courier").FontColor(PdfSharedComponents.DarkGray);
                            }
                        });
                    });
                });
            });

            page.Footer().Element(f =>
            {
                f.Row(r =>
                {
                    r.RelativeItem().Text("MAGNAVOLT Technical Services L.L.C - S.P.C  |  Outstanding Invoices Statement").FontSize(6.5f).FontColor(PdfSharedComponents.MutedGray);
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
