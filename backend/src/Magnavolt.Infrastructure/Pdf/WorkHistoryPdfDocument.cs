using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Application.Financial;
using System;
using System.Collections.Generic;
using System.Linq;

namespace Magnavolt.Infrastructure.Pdf;

public class WorkHistoryPdfDocument : IDocument
{
    private readonly CustomerFinancialAccountDto _account;
    private readonly List<WorkHistoryReportItemDto> _workHistory;
    private readonly string _companyName;
    private readonly string _companyAddress;
    private readonly string _tradeLicenseNumber;
    private readonly string _trnNumber;

    public WorkHistoryPdfDocument(
        CustomerFinancialAccountDto account,
        List<WorkHistoryReportItemDto> workHistory,
        string companyName = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
        string companyAddress = "Musaffah 32, Abu Dhabi, United Arab Emirates",
        string tradeLicenseNumber = "CN-6650361",
        string trnNumber = "100293847500003")
    {
        _account = account;
        _workHistory = workHistory;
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
                    "SERVICE & WORK ORDER HISTORY",
                    $"WRK-{_account.AccountId:D4}-{DateTime.UtcNow:yyyyMMdd}",
                    DateTime.UtcNow,
                    $"{_workHistory.Count} JOBS"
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
                        c.Item().Text("TOTAL COMPLETED JOBS:").FontSize(7f).Bold().FontColor(PdfSharedComponents.MutedGray);
                        c.Item().Text($"{_workHistory.Count} Service Requests").FontSize(10f).Bold().FontColor(PdfSharedComponents.NavyColor);
                    });
                });

                // Work History Table
                col.Item().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(65); // Job Ref
                        columns.ConstantColumn(55); // Date
                        columns.ConstantColumn(55); // Type
                        columns.ConstantColumn(85); // Machinery
                        columns.RelativeColumn(4);  // Scope / Diagnosis
                        columns.ConstantColumn(75); // Invoice #
                        columns.ConstantColumn(60); // Invoiced
                    });

                    table.Header(header =>
                    {
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Job #").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Date").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Type").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Equipment").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Reported Problem / Scope").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).Text("Invoice").FontSize(7f).Bold().FontColor(Colors.White);
                        header.Cell().Background(PdfSharedComponents.NavyColor).Padding(4).AlignRight().Text("Billed (AED)").FontSize(7f).Bold().FontColor(Colors.White);
                    });

                    int rowIndex = 0;
                    foreach (var job in _workHistory)
                    {
                        var rowBg = rowIndex % 2 == 0 ? "#FFFFFF" : PdfSharedComponents.LightBg;
                        rowIndex++;

                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(job.JobReference).FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text($"{job.ServiceDate:dd/MM/yyyy}").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(job.ServiceType).FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(job.EquipmentSummary ?? "General").FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(job.ProblemDescription).FontSize(7.5f).FontColor(PdfSharedComponents.DarkGray);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).Text(job.InvoiceNumber ?? "-").FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                        table.Cell().BorderBottom(1).BorderColor(PdfSharedComponents.BorderColor).Background(rowBg).Padding(3.5f).AlignRight().Text(job.InvoicedAmountAed.HasValue ? $"{job.InvoicedAmountAed.Value:N2}" : "-").FontSize(7.5f).Bold().FontColor(PdfSharedComponents.NavyColor);
                    }
                });
            });

            page.Footer().Element(f =>
            {
                f.Row(r =>
                {
                    r.RelativeItem().Text("MAGNAVOLT Technical Services L.L.C - S.P.C  |  Service & Engineering Operations Record").FontSize(6.5f).FontColor(PdfSharedComponents.MutedGray);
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
