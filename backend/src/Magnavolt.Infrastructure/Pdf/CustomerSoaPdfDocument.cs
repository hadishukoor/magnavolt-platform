using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Application.Financial;
using System;
using System.Linq;

namespace Magnavolt.Infrastructure.Pdf;

public class CustomerSoaPdfDocument : IDocument
{
    private readonly CustomerSoaDto _soa;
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

    public CustomerSoaPdfDocument(
        CustomerSoaDto soa,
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
        _soa = soa;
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

            // Header
            page.Header().Element(c =>
            {
                PdfSharedComponents.ComposeHeader(
                    c,
                    _companyName,
                    _companyAddress,
                    _tradeLicenseNumber,
                    _trnNumber,
                    "STATEMENT OF ACCOUNT",
                    $"SOA-{_soa.Account.AccountId:D4}-{_soa.StatementToDate:yyyyMMdd}",
                    _soa.GeneratedAt,
                    _soa.ClosingBalanceAed > 0 ? "OUTSTANDING" : "SETTLED"
                );
            });

            // Content Body
            page.Content().PaddingVertical(6).Column(col =>
            {
                // Account & Period Information Box
                col.Item().PaddingBottom(6).Border(1).BorderColor(PdfSharedComponents.BorderColor).CornerRadius(4).Background(PdfSharedComponents.LightBg).Padding(8).Row(row =>
                {
                    row.RelativeItem(6).Column(c =>
                    {
                        c.Item().Text("STATEMENT FOR:").FontSize(7f).Bold().FontColor(PdfSharedComponents.MutedGray);
                        c.Item().Text(_soa.Account.AccountName).FontSize(10f).ExtraBold().FontColor(PdfSharedComponents.NavyColor);
                        if (!string.IsNullOrWhiteSpace(_soa.Account.TrnNumber))
                        {
                            c.Item().Text($"TRN (Tax Number): {_soa.Account.TrnNumber}").FontSize(7.5f).FontFamily("Courier").Bold().FontColor(PdfSharedComponents.NavyColor);
                        }
                        if (!string.IsNullOrWhiteSpace(_soa.Account.PrimaryContactName) && _soa.Account.PrimaryContactName != _soa.Account.AccountName)
                        {
                            c.Item().Text($"Attention: {_soa.Account.PrimaryContactName}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        }
                        if (!string.IsNullOrWhiteSpace(_soa.Account.Address))
                        {
                            c.Item().Text($"{_soa.Account.Address}, {_soa.Account.City}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        }
                    });

                    row.RelativeItem(4).Column(c =>
                    {
                        c.Item().Text("STATEMENT PERIOD:").FontSize(7f).Bold().FontColor(PdfSharedComponents.MutedGray);
                        c.Item().Text($"{_soa.StatementFromDate:dd MMM yyyy}  to  {_soa.StatementToDate:dd MMM yyyy}").FontSize(8.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        c.Item().PaddingTop(2).Text($"Payment Terms: {(!string.IsNullOrWhiteSpace(_soa.Account.PaymentTerms) && _soa.Account.PaymentTerms != "Not Set" ? _soa.Account.PaymentTerms : "Not Set")}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        c.Item().Text($"Currency: AED (United Arab Emirates Dirham)").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        c.Item().Text($"Generated By: {_soa.GeneratedByName}").FontSize(7f).FontColor(PdfSharedComponents.MutedGray);
                    });
                });

                // Opening Balance Callout Ribbon
                col.Item().PaddingBottom(6).Background("#EFF6FF").Border(1).BorderColor("#BFDBFE").CornerRadius(4).Padding(6).Row(row =>
                {
                    row.RelativeItem().Text(t =>
                    {
                        t.Span("OPENING BALANCE AS OF ").FontSize(7.5f).Bold().FontColor("#1E40AF");
                        t.Span($"{_soa.StatementFromDate:dd MMM yyyy}: ").FontSize(7.5f).Bold().FontColor("#1E40AF");
                        t.Span($"AED {_soa.OpeningBalanceAed:N2}").FontSize(8.5f).ExtraBold().FontColor("#1E3A8A");
                    });
                    row.AutoItem().Text(_soa.OpeningBalanceAed > 0 ? "Forwarded Receivables" : "Zero Balance").FontSize(7.5f).Italic().FontColor("#3B82F6");
                });

                // Chronological Transaction Table
                col.Item().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(55); // Date
                        columns.ConstantColumn(70); // Ref / Doc
                        columns.RelativeColumn(5);  // Description & Job
                        columns.ConstantColumn(58); // Debit
                        columns.ConstantColumn(58); // Credit
                        columns.ConstantColumn(64); // Balance
                    });

                    // Table Header
                    table.Header(header =>
                    {
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Date").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Reference").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Description / Service Scope").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Debit (AED)").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Credit (AED)").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Balance (AED)").FontSize(7f).Bold().FontColor(Colors.White);
                    });

                    // Opening Balance Row
                    table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background("#F1F5F9").Padding(3.5f).Text($"{_soa.StatementFromDate:dd/MM/yyyy}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                    table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background("#F1F5F9").Padding(3.5f).Text("OB-FORWARD").FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                    table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background("#F1F5F9").Padding(3.5f).Text($"Opening Forwarded Balance").FontSize(7.5f).Italic().FontColor(PdfSharedComponents.DarkGray);
                    table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background("#F1F5F9").Padding(3.5f).AlignRight().Text("-").FontSize(7.5f).FontColor(PdfSharedComponents.MutedGray);
                    table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background("#F1F5F9").Padding(3.5f).AlignRight().Text("-").FontSize(7.5f).FontColor(PdfSharedComponents.MutedGray);
                    table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background("#F1F5F9").Padding(3.5f).AlignRight().Text($"{_soa.OpeningBalanceAed:N2}").FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);

                    int rowIndex = 0;
                    foreach (var tx in _soa.PeriodTransactions)
                    {
                        var rowBg = rowIndex % 2 == 0 ? "#FFFFFF" : PdfSharedComponents.LightBg;
                        rowIndex++;

                        var dateText = $"{tx.TransactionDate:dd/MM/yyyy}";
                        var refText = tx.ReferenceNumber;
                        var descText = tx.Description;
                        if (!string.IsNullOrWhiteSpace(tx.JobReference))
                        {
                            descText += $" (Job: {tx.JobReference})";
                        }

                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(dateText).FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(refText).FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(descText).FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).AlignRight().Text(tx.DebitAmountAed.HasValue ? $"{tx.DebitAmountAed.Value:N2}" : "-").FontSize(7.5f).Bold().FontColor(tx.DebitAmountAed.HasValue ? PdfSharedComponents.NavyColor : PdfSharedComponents.MutedGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).AlignRight().Text(tx.CreditAmountAed.HasValue ? $"{tx.CreditAmountAed.Value:N2}" : "-").FontSize(7.5f).Bold().FontColor(tx.CreditAmountAed.HasValue ? "#047857" : PdfSharedComponents.MutedGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).AlignRight().Text($"{tx.RunningBalanceAed:N2}").FontSize(7.5f).Bold().FontColor(tx.RunningBalanceAed > 0 ? "#B91C1C" : PdfSharedComponents.NavyColor);
                    }
                });

                // Financial Totals Summary Card
                col.Item().PaddingTop(8).Row(row =>
                {
                    row.RelativeItem(5).Border(1).BorderColor(PdfSharedComponents.BorderColor).CornerRadius(4).Background(PdfSharedComponents.LightBg).Padding(6).Column(b =>
                    {
                        b.Item().Text("BANK DETAILS (UAE):").FontSize(7f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        b.Item().Text($"Bank Name: {_bankName}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        b.Item().Text($"Account Name: {_bankAccountName}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        if (!string.IsNullOrWhiteSpace(_bankBranch))
                        {
                            b.Item().Text($"Branch: {_bankBranch}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        }
                        if (!string.IsNullOrWhiteSpace(_bankAccountNumber))
                        {
                            b.Item().Text($"Account Number: {_bankAccountNumber}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        }
                        b.Item().Text($"IBAN: {_iban}").FontSize(8f).FontFamily("Courier").Bold().FontColor(PdfSharedComponents.NavyColor);
                        if (!string.IsNullOrWhiteSpace(_currency))
                        {
                            b.Item().Text($"Currency: {_currency}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        }
                        if (!string.IsNullOrWhiteSpace(_swiftCode))
                        {
                            b.Item().Text($"SWIFT / BIC: {_swiftCode}").FontSize(7.5f).FontFamily("Courier").FontColor(PdfSharedComponents.DarkGray);
                        }
                    });

                    row.ConstantItem(12);

                    row.RelativeItem(5).Border(1).BorderColor(PdfSharedComponents.BorderColor).CornerRadius(4).Background(PdfSharedComponents.LightBg).Padding(6).Column(s =>
                    {
                        s.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Opening Balance:").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                            r.AutoItem().Text($"AED {_soa.OpeningBalanceAed:N2}").FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        });
                        s.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Total Period Debits (Invoices):").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                            r.AutoItem().Text($"AED {_soa.TotalPeriodDebitsAed:N2}").FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        });
                        s.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Total Period Credits (Settled Payments):").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                            r.AutoItem().Text($"AED {_soa.TotalPeriodCreditsAed:N2}").FontSize(7.5f).Bold().FontColor("#047857");
                        });
                        s.Item().PaddingTop(2).BorderTop(1).BorderColor(PdfSharedComponents.BorderColor).Row(r =>
                        {
                            r.RelativeItem().Text("CLOSING BALANCE DUE:").FontSize(8.5f).ExtraBold().FontColor(PdfSharedComponents.NavyColor);
                            r.AutoItem().Text($"AED {_soa.ClosingBalanceAed:N2}").FontSize(9.5f).ExtraBold().FontColor(_soa.ClosingBalanceAed > 0 ? "#B91C1C" : "#047857");
                        });
                    });
                });

                // Aging Breakdown Footer Ribbon
                col.Item().PaddingTop(8).Border(1).BorderColor(PdfSharedComponents.BorderColor).CornerRadius(4).Background(PdfSharedComponents.NavyColor).Padding(6).Column(a =>
                {
                    a.Item().Text("ACCOUNTS RECEIVABLE AGING ANALYSIS (BY INVOICE DUE DATE):").FontSize(7f).Bold().FontColor(PdfSharedComponents.BrandOrange);
                    a.Item().PaddingTop(2).Row(ar =>
                    {
                        ar.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Current / Not Due").FontSize(6.5f).FontColor(Colors.White);
                            c.Item().Text($"AED {_soa.AgingSummary.CurrentAed:N2}").FontSize(7.5f).Bold().FontColor(Colors.White);
                        });
                        ar.RelativeItem().Column(c =>
                        {
                            c.Item().Text("1 - 30 Days").FontSize(6.5f).FontColor(Colors.White);
                            c.Item().Text($"AED {_soa.AgingSummary.Days1To30Aed:N2}").FontSize(7.5f).Bold().FontColor(Colors.White);
                        });
                        ar.RelativeItem().Column(c =>
                        {
                            c.Item().Text("31 - 60 Days").FontSize(6.5f).FontColor(Colors.White);
                            c.Item().Text($"AED {_soa.AgingSummary.Days31To60Aed:N2}").FontSize(7.5f).Bold().FontColor(Colors.White);
                        });
                        ar.RelativeItem().Column(c =>
                        {
                            c.Item().Text("61 - 90 Days").FontSize(6.5f).FontColor(Colors.White);
                            c.Item().Text($"AED {_soa.AgingSummary.Days61To90Aed:N2}").FontSize(7.5f).Bold().FontColor(Colors.White);
                        });
                        ar.RelativeItem().Column(c =>
                        {
                            c.Item().Text("90+ Days").FontSize(6.5f).FontColor(Colors.White);
                            c.Item().Text($"AED {_soa.AgingSummary.Days90PlusAed:N2}").FontSize(7.5f).Bold().FontColor(PdfSharedComponents.BrandOrange);
                        });
                        ar.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Total Outstanding").FontSize(6.5f).Bold().FontColor(PdfSharedComponents.BrandOrange);
                            c.Item().Text($"AED {_soa.AgingSummary.TotalOutstandingAed:N2}").FontSize(8f).ExtraBold().FontColor(PdfSharedComponents.BrandOrange);
                        });
                    });
                });
            });

            // Footer
            page.Footer().Element(f =>
            {
                f.Row(r =>
                {
                    r.RelativeItem().Text(t =>
                    {
                        t.Span("MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Financial Record  |  admin@magnavoltuae.com  |  +971 55 962 0032").FontSize(6.5f).FontColor(PdfSharedComponents.MutedGray);
                    });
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
