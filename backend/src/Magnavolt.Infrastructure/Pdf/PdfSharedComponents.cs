using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Pdf;

public static class PdfSharedComponents
{
    // Official Corporate Brand Colors
    public static readonly string NavyColor = "#102033";      // Primary Corporate Navy
    public static readonly string AccentGold = "#DE9843";     // Primary Accent Gold
    public static readonly string DarkGray = "#334155";       // Neutral Slate Dark
    public static readonly string MutedGray = "#64748B";      // Secondary Slate Text
    public static readonly string LightBg = "#F8FAFC";        // Subtly Off-white Header/Cell Fill
    public static readonly string BorderColor = "#E2E8F0";     // Thin Table & Divider Border

    public static void ComposeHeader(IContainer container, Company primaryCompany, string documentTitle, string documentNumber, string documentSubTitle, DateTime issueDate)
    {
        container.Row(row =>
        {
            // Left Column: Official Enterprise Header & Legal Registration
            row.RelativeItem(7).Column(column =>
            {
                column.Item().Text("MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C")
                    .FontSize(15)
                    .ExtraBold()
                    .FontColor(NavyColor);

                column.Item().Text("Commercial & Industrial Machinery Engineering Services")
                    .FontSize(9)
                    .SemiBold()
                    .FontColor(AccentGold);

                var addressStr = !string.IsNullOrWhiteSpace(primaryCompany.Address) 
                    ? $"{primaryCompany.Address}, {primaryCompany.City}, UAE" 
                    : "P.O. Box 94821, Dubai & Abu Dhabi, United Arab Emirates";

                column.Item().Text(addressStr)
                    .FontSize(8)
                    .FontColor(DarkGray);

                var trnStr = !string.IsNullOrWhiteSpace(primaryCompany.TrnNumber) ? primaryCompany.TrnNumber : "100492817200003";
                var licenseStr = !string.IsNullOrWhiteSpace(primaryCompany.TradeLicenseNumber) ? primaryCompany.TradeLicenseNumber : "CN-1092834";

                column.Item().Text($"TRN: {trnStr}  |  Trade License: {licenseStr}")
                    .FontSize(8)
                    .SemiBold()
                    .FontColor(DarkGray);

                column.Item().Text("Phone: +971 4 888 9900  |  Email: info@magnavolt.ae  |  Web: www.magnavolt.ae")
                    .FontSize(8)
                    .FontColor(MutedGray);
            });

            // Right Column: Document Type Badge & Identification Number
            row.RelativeItem(5).Column(column =>
            {
                column.Item().AlignRight().Text(documentTitle.ToUpperInvariant())
                    .FontSize(18)
                    .ExtraBold()
                    .FontColor(NavyColor);

                column.Item().AlignRight().Text(documentNumber)
                    .FontSize(11)
                    .Bold()
                    .FontColor(AccentGold);

                if (!string.IsNullOrWhiteSpace(documentSubTitle))
                {
                    column.Item().AlignRight().Text(documentSubTitle)
                        .FontSize(9)
                        .SemiBold()
                        .FontColor(DarkGray);
                }

                column.Item().AlignRight().Text($"Issue Date: {issueDate:dd MMM yyyy}")
                    .FontSize(8)
                    .FontColor(DarkGray);
            });
        });
    }

    public static void ComposeBillTo(
        IContainer container, 
        string customerName, 
        string? companyName, 
        string phone, 
        string email, 
        string? serviceRequestRef, 
        string? quotationRef = null,
        string? paymentTerms = null,
        string? customerTrn = null,
        string? revisionNo = "R0 Initial Issue",
        DateTime? expiryOrDueDate = null)
    {
        container.PaddingVertical(8).Row(row =>
        {
            // Left Box: Customer Bill-To Details
            row.RelativeItem(6).Border(1).BorderColor(BorderColor).Background(LightBg).Padding(8).Column(column =>
            {
                column.Item().Text("CLIENT / CUSTOMER INFORMATION").FontSize(8).Bold().FontColor(NavyColor);
                if (!string.IsNullOrWhiteSpace(companyName))
                {
                    column.Item().Text(companyName).FontSize(10).Bold().FontColor(NavyColor);
                }
                column.Item().Text($"Attention: {customerName}").FontSize(8.5f).SemiBold().FontColor(DarkGray);
                column.Item().Text($"Phone: {phone}  |  Email: {email}").FontSize(8).FontColor(DarkGray);
                if (!string.IsNullOrWhiteSpace(customerTrn))
                {
                    column.Item().Text($"Client TRN: {customerTrn}").FontSize(8).SemiBold().FontColor(DarkGray);
                }
            });

            row.RelativeItem(0.5f); // Spacer

            // Right Box: Workflow Traceability & Document Metadata
            row.RelativeItem(5.5f).Border(1).BorderColor(BorderColor).Background(LightBg).Padding(8).Column(column =>
            {
                column.Item().Text("DOCUMENT & WORKFLOW TRACEABILITY").FontSize(8).Bold().FontColor(NavyColor);
                if (!string.IsNullOrWhiteSpace(serviceRequestRef))
                {
                    column.Item().Text($"Service Ticket Ref: {serviceRequestRef}").FontSize(8.5f).SemiBold().FontColor(DarkGray);
                }
                if (!string.IsNullOrWhiteSpace(quotationRef))
                {
                    column.Item().Text($"Linked Quotation: {quotationRef}").FontSize(8.5f).SemiBold().FontColor(DarkGray);
                }
                if (!string.IsNullOrWhiteSpace(revisionNo))
                {
                    column.Item().Text($"Revision Status: {revisionNo}").FontSize(8).FontColor(DarkGray);
                }
                if (!string.IsNullOrWhiteSpace(paymentTerms))
                {
                    column.Item().Text($"Payment Terms: {paymentTerms}").FontSize(8).FontColor(DarkGray);
                }
                if (expiryOrDueDate.HasValue)
                {
                    column.Item().Text($"Valid / Due Date: {expiryOrDueDate.Value:dd MMM yyyy}").FontSize(8).SemiBold().FontColor(DarkGray);
                }
                column.Item().Text("Currency: AED (United Arab Emirates Dirham)").FontSize(7.5f).FontColor(MutedGray);
            });
        });
    }

    public static void ComposeProjectRemarks(IContainer container, string? engineerName, string? duration, string? scopeSummary, string? warrantyTerms)
    {
        container.PaddingVertical(4).Border(1).BorderColor(BorderColor).Background("#FAF5EF").Padding(8).Column(col =>
        {
            col.Item().Text("PROJECT SCOPE & TECHNICAL SPECIFICATIONS").FontSize(8).Bold().FontColor(NavyColor);
            
            var leadEng = !string.IsNullOrWhiteSpace(engineerName) ? engineerName : "Senior Commercial Laundry Engineer";
            var estDur = !string.IsNullOrWhiteSpace(duration) ? duration : "1 - 2 Business Days (On-Site Execution)";
            col.Item().Text($"Lead Engineer: {leadEng}  |  Estimated Work Duration: {estDur}").FontSize(8).SemiBold().FontColor(DarkGray);

            if (!string.IsNullOrWhiteSpace(scopeSummary))
            {
                col.Item().Text($"Scope of Work: {scopeSummary}").FontSize(8).FontColor(DarkGray);
            }
            else
            {
                col.Item().Text("Scope of Work: Comprehensive mechanical diagnostic inspection, replacement of worn internal spare components, system pressure testing, and operational commissioning under full load.").FontSize(8).FontColor(DarkGray);
            }

            var warranty = !string.IsNullOrWhiteSpace(warrantyTerms) ? warrantyTerms : "90 Days Warranty on OEM spare parts & workmanship";
            col.Item().Text($"Warranty Terms: {warranty}").FontSize(8).SemiBold().FontColor(AccentGold);
        });
    }

    public static void ComposeTotals(IContainer container, decimal subtotal, decimal discount, decimal grandTotal, decimal paidAmount = 0)
    {
        var vatAmount = subtotal * 0.05m;
        var finalTotal = grandTotal > 0 ? grandTotal : (subtotal - discount + vatAmount);
        var balanceDue = finalTotal - paidAmount;

        container.AlignRight().Width(260).Column(column =>
        {
            column.Item().Row(r =>
            {
                r.RelativeItem().Text("Subtotal:").FontSize(8.5f).FontColor(DarkGray);
                r.RelativeItem().AlignRight().Text($"{subtotal:N2} AED").FontSize(8.5f).FontColor(DarkGray);
            });

            if (discount > 0)
            {
                column.Item().Row(r =>
                {
                    r.RelativeItem().Text("Discount:").FontSize(8.5f).FontColor(DarkGray);
                    r.RelativeItem().AlignRight().Text($"-{discount:N2} AED").FontSize(8.5f).FontColor(DarkGray);
                });
            }

            column.Item().Row(r =>
            {
                r.RelativeItem().Text("UAE VAT (5%):").FontSize(8.5f).FontColor(DarkGray);
                r.RelativeItem().AlignRight().Text($"{vatAmount:N2} AED").FontSize(8.5f).FontColor(DarkGray);
            });

            column.Item().LineHorizontal(1).LineColor(BorderColor);

            column.Item().PaddingTop(3).Background(NavyColor).Padding(6).Row(r =>
            {
                r.RelativeItem().Text("GRAND TOTAL:").FontSize(10).Bold().FontColor(Colors.White);
                r.RelativeItem().AlignRight().Text($"{finalTotal:N2} AED").FontSize(10).Bold().FontColor(AccentGold);
            });

            if (paidAmount > 0)
            {
                column.Item().PaddingTop(3).Row(r =>
                {
                    r.RelativeItem().Text("Amount Paid:").FontSize(8.5f).SemiBold().FontColor(DarkGray);
                    r.RelativeItem().AlignRight().Text($"{paidAmount:N2} AED").FontSize(8.5f).SemiBold().FontColor(DarkGray);
                });

                column.Item().Row(r =>
                {
                    r.RelativeItem().Text("Balance Due:").FontSize(9).Bold().FontColor(NavyColor);
                    r.RelativeItem().AlignRight().Text($"{balanceDue:N2} AED").FontSize(9).Bold().FontColor(NavyColor);
                });
            }
        });
    }

    public static void ComposePaymentRemittance(IContainer container, string companyName, string trn)
    {
        var accountName = !string.IsNullOrWhiteSpace(companyName) && companyName.Contains("MAGNAVOLT")
            ? companyName
            : "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C";

        container.PaddingTop(8).Border(1).BorderColor(BorderColor).Background(LightBg).Padding(8).Column(c =>
        {
            c.Item().Text("BANK PAYMENT REMITTANCE DETAILS (UAE)").FontSize(8.5f).Bold().FontColor(NavyColor);
            c.Item().Text($"Account Name: {accountName}").FontSize(8).SemiBold().FontColor(DarkGray);
            c.Item().Text("Bank Name: Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)").FontSize(8).FontColor(DarkGray);
            c.Item().Text("IBAN: AE48 0260 0000 1234 5678 901  |  SWIFT / BIC Code: CBDUAE2X").FontSize(8).FontColor(DarkGray);
            c.Item().Text($"Currency: AED (Dirhams)  |  Corporate TRN: {trn}").FontSize(8).FontColor(MutedGray);
        });
    }

    public static void ComposeSignatureArea(IContainer container, string companyName)
    {
        container.PaddingTop(18).Column(col =>
        {
            col.Item().Row(row =>
            {
                row.RelativeItem().Column(c =>
                {
                    c.Item().Text("Prepared By").FontSize(7.5f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(22).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().Text("Service Administration").FontSize(7.5f).FontColor(MutedGray);
                });

                row.RelativeItem(0.2f); // Spacer

                row.RelativeItem().Column(c =>
                {
                    c.Item().Text("Reviewed By").FontSize(7.5f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(22).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().Text("Lead Operations Engineer").FontSize(7.5f).FontColor(MutedGray);
                });

                row.RelativeItem(0.2f); // Spacer

                row.RelativeItem().Column(c =>
                {
                    c.Item().Text("Approved By").FontSize(7.5f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(22).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().Text("General Management").FontSize(7.5f).FontColor(MutedGray);
                });

                row.RelativeItem(0.2f); // Spacer

                row.RelativeItem(1.3f).Column(c =>
                {
                    c.Item().Text("Client Acceptance & Stamp").FontSize(7.5f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(22).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().Text("Authorized Signature & Date").FontSize(7.5f).FontColor(MutedGray);
                });
            });
        });
    }

    public static void ComposeFooter(IContainer container)
    {
        container.AlignMiddle().Row(row =>
        {
            row.RelativeItem().Text("MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE")
                .FontSize(7.5f).FontColor(MutedGray);

            row.RelativeItem().AlignRight().Text(x =>
            {
                x.Span("Page ").FontSize(7.5f).FontColor(MutedGray);
                x.CurrentPageNumber().FontSize(7.5f).FontColor(MutedGray);
                x.Span(" of ").FontSize(7.5f).FontColor(MutedGray);
                x.TotalPages().FontSize(7.5f).FontColor(MutedGray);
            });
        });
    }
}

