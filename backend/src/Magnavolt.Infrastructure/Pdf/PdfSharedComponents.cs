using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Pdf;

public static class PdfSharedComponents
{
    // Color Palette
    public static readonly string NavyColor = "#1D293B";
    public static readonly string AccentOrange = "#E09C47";
    public static readonly string DarkGray = "#334155";
    public static readonly string LightBg = "#F8FAFC";
    public static readonly string BorderColor = "#E2E8F0";

    public static void ComposeHeader(IContainer container, Company primaryCompany, string documentTitle, string documentNumber, string documentSubTitle, DateTime issueDate)
    {
        container.Row(row =>
        {
            // Left Column: Company Master Info (Loaded dynamically from Company entity)
            row.RelativeItem(7).Column(column =>
            {
                column.Item().Text(primaryCompany.CompanyName)
                    .FontSize(18)
                    .Bold()
                    .FontColor(NavyColor);

                column.Item().Text("Commercial Equipment Technical Services")
                    .FontSize(10)
                    .SemiBold()
                    .FontColor(AccentOrange);

                column.Item().Text($"{primaryCompany.Address}, {primaryCompany.City}, UAE")
                    .FontSize(9)
                    .FontColor(DarkGray);

                column.Item().Text($"TRN: {primaryCompany.TrnNumber}  |  License: {primaryCompany.TradeLicenseNumber}")
                    .FontSize(9)
                    .FontColor(DarkGray);
            });

            // Right Column: Document Details Badge
            row.RelativeItem(5).Column(column =>
            {
                column.Item().AlignRight().Text(documentTitle.ToUpperInvariant())
                    .FontSize(20)
                    .ExtraBold()
                    .FontColor(NavyColor);

                column.Item().AlignRight().Text(documentNumber)
                    .FontSize(12)
                    .Bold()
                    .FontColor(AccentOrange);

                if (!string.IsNullOrWhiteSpace(documentSubTitle))
                {
                    column.Item().AlignRight().Text(documentSubTitle)
                        .FontSize(9)
                        .SemiBold()
                        .FontColor(DarkGray);
                }

                column.Item().AlignRight().Text($"Date: {issueDate:yyyy-MM-dd}")
                    .FontSize(9)
                    .FontColor(DarkGray);
            });
        });
    }

    public static void ComposeBillTo(IContainer container, string customerName, string? companyName, string phone, string email, string? serviceRequestRef, string? paymentTerms = null)
    {
        container.PaddingVertical(10).Row(row =>
        {
            row.RelativeItem(6).Border(1).BorderColor(BorderColor).Background(LightBg).Padding(10).Column(column =>
            {
                column.Item().Text("CUSTOMER BILL-TO").FontSize(9).Bold().FontColor(NavyColor);
                column.Item().Text(customerName).FontSize(11).Bold().FontColor(DarkGray);
                if (!string.IsNullOrWhiteSpace(companyName))
                {
                    column.Item().Text(companyName).FontSize(9).SemiBold().FontColor(DarkGray);
                }
                column.Item().Text($"Phone: {phone}").FontSize(9).FontColor(DarkGray);
                column.Item().Text($"Email: {email}").FontSize(9).FontColor(DarkGray);
            });

            row.RelativeItem(1); // Spacer

            row.RelativeItem(5).Border(1).BorderColor(BorderColor).Background(LightBg).Padding(10).Column(column =>
            {
                column.Item().Text("REFERENCE DETAILS").FontSize(9).Bold().FontColor(NavyColor);
                if (!string.IsNullOrWhiteSpace(serviceRequestRef))
                {
                    column.Item().Text($"Service Ticket: {serviceRequestRef}").FontSize(9).SemiBold().FontColor(DarkGray);
                }
                if (!string.IsNullOrWhiteSpace(paymentTerms))
                {
                    column.Item().Text($"Payment Terms: {paymentTerms}").FontSize(9).SemiBold().FontColor(DarkGray);
                }
                column.Item().Text("Currency: AED (United Arab Emirates Dirham)").FontSize(8).FontColor(DarkGray);
            });
        });
    }

    public static void ComposeTotals(IContainer container, decimal subtotal, decimal discount, decimal grandTotal)
    {
        container.AlignRight().Width(240).Column(column =>
        {
            column.Item().Row(r =>
            {
                r.RelativeItem().Text("Subtotal:").FontSize(9).FontColor(DarkGray);
                r.RelativeItem().AlignRight().Text($"{subtotal:N2} AED").FontSize(9).FontColor(DarkGray);
            });

            if (discount > 0)
            {
                column.Item().Row(r =>
                {
                    r.RelativeItem().Text("Discount:").FontSize(9).FontColor(DarkGray);
                    r.RelativeItem().AlignRight().Text($"-{discount:N2} AED").FontSize(9).FontColor(DarkGray);
                });
            }

            column.Item().LineHorizontal(1).LineColor(BorderColor);

            column.Item().PaddingTop(3).Row(r =>
            {
                r.RelativeItem().Text("Grand Total:").FontSize(11).Bold().FontColor(NavyColor);
                r.RelativeItem().AlignRight().Text($"{grandTotal:N2} AED").FontSize(11).Bold().FontColor(NavyColor);
            });
        });
    }

    public static void ComposeSignatureArea(IContainer container, string companyName)
    {
        container.PaddingTop(25).Row(row =>
        {
            row.RelativeItem(6).Column(col =>
            {
                col.Item().Text("Terms & Conditions:").FontSize(8).Bold().FontColor(NavyColor);
                col.Item().Text("1. Prices are final customer amounts in AED.").FontSize(8).FontColor(DarkGray);
                col.Item().Text("2. Payment due according to terms specified.").FontSize(8).FontColor(DarkGray);
                col.Item().Text("3. Goods remain company property until full payment.").FontSize(8).FontColor(DarkGray);
            });

            row.RelativeItem(1);

            row.RelativeItem(5).Column(col =>
            {
                col.Item().AlignRight().Text($"For {companyName}").FontSize(9).Bold().FontColor(NavyColor);
                col.Item().PaddingTop(35).LineHorizontal(1).LineColor(BorderColor);
                col.Item().AlignRight().Text("Authorized Stamp & Signature").FontSize(8).FontColor(DarkGray);
            });
        });
    }

    public static void ComposeFooter(IContainer container)
    {
        container.AlignMiddle().Row(row =>
        {
            row.RelativeItem().Text("MAGNAVOLT Technical Services L.L.C - S.P.C  |  Abu Dhabi & Dubai, UAE")
                .FontSize(8).FontColor(DarkGray);

            row.RelativeItem().AlignRight().Text(x =>
            {
                x.Span("Page ").FontSize(8).FontColor(DarkGray);
                x.CurrentPageNumber().FontSize(8).FontColor(DarkGray);
                x.Span(" of ").FontSize(8).FontColor(DarkGray);
                x.TotalPages().FontSize(8).FontColor(DarkGray);
            });
        });
    }
}
