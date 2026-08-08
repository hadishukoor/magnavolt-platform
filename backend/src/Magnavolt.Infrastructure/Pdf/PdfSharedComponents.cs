using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Magnavolt.Core.Entities;
using System;
using System.IO;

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

    private static byte[]? GetLogoImageBytes()
    {
        try
        {
            var pathsToTry = new[]
            {
                Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "wwwroot", "assets", "logo", "primary", "primary.png"),
                Path.Combine(Directory.GetCurrentDirectory(), "frontend", "public", "assets", "logo", "primary", "primary.png"),
                Path.Combine(Directory.GetCurrentDirectory(), "..", "frontend", "public", "assets", "logo", "primary", "primary.png"),
                "/Users/hadishukoor/Developer/client-projects/MAGNAVOLT LLC-SPC UAE/frontend/public/assets/logo/primary/primary.png"
            };

            foreach (var p in pathsToTry)
            {
                if (File.Exists(p))
                {
                    return File.ReadAllBytes(p);
                }
            }
        }
        catch
        {
            // Silently fallback if image reading fails
        }
        return null;
    }

    public static void ComposeHeader(IContainer container, Company primaryCompany, string documentTitle, string documentNumber, string documentSubTitle, DateTime issueDate)
    {
        var logoBytes = GetLogoImageBytes();

        container.Column(col =>
        {
            col.Item().Background(NavyColor).Padding(10).Row(row =>
            {
                // Left Column: Logo + Official Enterprise Header & Legal Registration
                row.RelativeItem(7).Row(leftRow =>
                {
                    if (logoBytes != null && logoBytes.Length > 0)
                    {
                        leftRow.ConstantItem(105).Image(logoBytes).FitArea();
                        leftRow.ConstantItem(8); // Spacer
                    }

                    leftRow.RelativeItem().Column(column =>
                    {
                        column.Item().Text("MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C")
                            .FontSize(10.5f)
                            .ExtraBold()
                            .FontColor(Colors.White);

                        column.Item().Text("Commercial & Industrial Machinery Engineering Services")
                            .FontSize(7.5f)
                            .SemiBold()
                            .FontColor(AccentGold);

                        var addressStr = !string.IsNullOrWhiteSpace(primaryCompany.Address) 
                            ? $"{primaryCompany.Address}, {primaryCompany.City}, UAE" 
                            : "P.O. Box 94821, Dubai & Abu Dhabi, United Arab Emirates";

                        column.Item().Text(addressStr)
                            .FontSize(7f)
                            .FontColor("#94A3B8");

                        var trnStr = !string.IsNullOrWhiteSpace(primaryCompany.TrnNumber) ? primaryCompany.TrnNumber : "100492817200003";
                        var licenseStr = !string.IsNullOrWhiteSpace(primaryCompany.TradeLicenseNumber) ? primaryCompany.TradeLicenseNumber : "CN-1092834";

                        column.Item().Text($"TRN: {trnStr}  |  Trade License: {licenseStr}")
                            .FontSize(7f)
                            .SemiBold()
                            .FontColor("#CBD5E1");
                    });
                });

                // Right Column: Document Type Badge & Identification Number
                row.RelativeItem(5).Column(column =>
                {
                    var isInvoice = documentTitle.Contains("INVOICE", StringComparison.OrdinalIgnoreCase);
                    var badgeBg = isInvoice ? "#064E3B" : "#78350F";
                    var badgeFg = isInvoice ? "#34D399" : "#F59E0B";

                    column.Item().AlignRight().Background(badgeBg).PaddingHorizontal(6).PaddingVertical(2).Text(documentTitle.ToUpperInvariant())
                        .FontSize(7.5f)
                        .ExtraBold()
                        .FontColor(badgeFg);

                    column.Item().PaddingTop(2).AlignRight().Text(documentNumber)
                        .FontSize(13)
                        .ExtraBold()
                        .FontColor(Colors.White);

                    column.Item().AlignRight().Text($"Issued Date: {issueDate:dd MMM yyyy}")
                        .FontSize(7.5f)
                        .FontColor("#94A3B8");
                });
            });

            // Gold Accent Line
            col.Item().Height(3).Background(AccentGold);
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
        container.PaddingVertical(6).Row(row =>
        {
            // Left Box: Customer Bill-To Details
            row.RelativeItem(6).Border(1).BorderColor(BorderColor).Background(LightBg).Padding(6).Column(column =>
            {
                column.Item().Text("CLIENT / CUSTOMER INFORMATION").FontSize(7f).Bold().FontColor(MutedGray);
                if (!string.IsNullOrWhiteSpace(companyName))
                {
                    column.Item().Text(companyName).FontSize(9f).Bold().FontColor(NavyColor);
                }
                column.Item().Text($"Attention: {customerName}").FontSize(8f).SemiBold().FontColor(DarkGray);
                column.Item().Text($"Contact: {email}").FontSize(7.5f).FontColor(DarkGray);
                if (!string.IsNullOrWhiteSpace(customerTrn))
                {
                    column.Item().Text($"Client TRN: {customerTrn} (Registered Corporate Account)").FontSize(7.5f).SemiBold().FontColor(DarkGray);
                }
            });

            row.RelativeItem(0.4f); // Spacer

            // Right Box: Workflow Traceability & Document Metadata
            row.RelativeItem(5.6f).Border(1).BorderColor(BorderColor).Background(LightBg).Padding(6).Column(column =>
            {
                column.Item().Text("DOCUMENT & WORKFLOW TRACEABILITY").FontSize(7f).Bold().FontColor(MutedGray);
                if (!string.IsNullOrWhiteSpace(serviceRequestRef))
                {
                    column.Item().Text($"Linked Service Ticket: {serviceRequestRef}").FontSize(8f).SemiBold().FontColor(DarkGray);
                }
                if (!string.IsNullOrWhiteSpace(quotationRef))
                {
                    column.Item().Text($"Source Quotation Ref: {quotationRef}").FontSize(8f).SemiBold().FontColor(DarkGray);
                }
                if (!string.IsNullOrWhiteSpace(paymentTerms))
                {
                    column.Item().Text($"Payment Terms: {paymentTerms}").FontSize(8f).SemiBold().FontColor(DarkGray);
                }
                column.Item().Text("Transaction Currency: AED (United Arab Emirates Dirham)").FontSize(7.5f).FontColor(DarkGray);
            });
        });
    }

    public static void ComposeProjectRemarks(IContainer container, string? engineerName, string? duration, string? scopeSummary, string? warrantyTerms)
    {
        container.PaddingVertical(4).Border(1).BorderColor(BorderColor).Background("#FAF5EF").Padding(6).Column(col =>
        {
            col.Item().Text("PROJECT SCOPE & TECHNICAL SPECIFICATIONS").FontSize(7f).Bold().FontColor(NavyColor);
            
            var leadEng = !string.IsNullOrWhiteSpace(engineerName) ? engineerName : "Senior Engineering Specialist";
            var estDur = !string.IsNullOrWhiteSpace(duration) ? duration : "1 - 2 Days On-Site";
            col.Item().Text($"Lead Engineer: {leadEng}  |  Estimated Work Duration: {estDur}").FontSize(7.5f).SemiBold().FontColor(DarkGray);

            if (!string.IsNullOrWhiteSpace(scopeSummary))
            {
                col.Item().Text($"Scope of Work: {scopeSummary}").FontSize(7.5f).FontColor(DarkGray);
            }

            var warranty = !string.IsNullOrWhiteSpace(warrantyTerms) ? warrantyTerms : "90 Days Commercial Warranty Valid";
            col.Item().Text($"Warranty Terms: {warranty}").FontSize(7.5f).SemiBold().FontColor(AccentGold);
        });
    }

    public static void ComposeTotals(IContainer container, decimal subtotal, decimal discount, decimal grandTotal, decimal paidAmount = 0)
    {
        var finalTotal = subtotal - discount;
        var balanceDue = finalTotal - paidAmount;

        container.AlignRight().Width(240).Column(column =>
        {
            column.Item().Border(1).BorderColor(BorderColor).Background(LightBg).Padding(6).Column(inner =>
            {
                inner.Item().Row(r =>
                {
                    r.RelativeItem().Text("Subtotal AED:").FontSize(8f).FontColor(DarkGray);
                    r.RelativeItem().AlignRight().Text($"{subtotal:N2} AED").FontSize(8f).Bold().FontColor(NavyColor);
                });

                if (discount > 0)
                {
                    inner.Item().Row(r =>
                    {
                        r.RelativeItem().Text("Commercial Discount:").FontSize(8f).FontColor(DarkGray);
                        r.RelativeItem().AlignRight().Text($"-{discount:N2} AED").FontSize(8f).SemiBold().FontColor("#DC2626");
                    });
                }

                inner.Item().PaddingTop(3).Background(NavyColor).Padding(5).Row(r =>
                {
                    r.RelativeItem().Text("INVOICE TOTAL:").FontSize(9f).Bold().FontColor(Colors.White);
                    r.RelativeItem().AlignRight().Text($"{finalTotal:N2} AED").FontSize(9.5f).Bold().FontColor(AccentGold);
                });

                if (paidAmount > 0)
                {
                    inner.Item().PaddingTop(3).Row(r =>
                    {
                        r.RelativeItem().Text("Amount Settled:").FontSize(7.5f).SemiBold().FontColor(DarkGray);
                        r.RelativeItem().AlignRight().Text($"{paidAmount:N2} AED").FontSize(7.5f).SemiBold().FontColor("#059669");
                    });

                    inner.Item().Row(r =>
                    {
                        r.RelativeItem().Text("Outstanding Balance:").FontSize(8f).Bold().FontColor(NavyColor);
                        r.RelativeItem().AlignRight().Text($"{balanceDue:N2} AED").FontSize(8f).Bold().FontColor(NavyColor);
                    });
                }
            });
        });
    }

    public static void ComposePaymentRemittance(IContainer container, string companyName, string trn)
    {
        var accountName = !string.IsNullOrWhiteSpace(companyName) && companyName.Contains("MAGNAVOLT")
            ? companyName
            : "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C";

        container.PaddingTop(5).Background(NavyColor).Border(1).BorderColor("#1E293B").Padding(6).Column(c =>
        {
            c.Item().Row(r =>
            {
                r.RelativeItem().Text("BANK PAYMENT REMITTANCE DETAILS (UAE)").FontSize(7f).Bold().FontColor(AccentGold);
                r.RelativeItem().AlignRight().Text("Corporate Banking").FontSize(7f).FontColor("#94A3B8");
            });

            c.Item().PaddingVertical(2).LineHorizontal(0.5f).LineColor("#1E293B");

            c.Item().Row(row =>
            {
                row.RelativeItem().Column(col =>
                {
                    col.Item().Text("Beneficiary Account Name:").FontSize(6.5f).FontColor("#94A3B8");
                    col.Item().Text(accountName).FontSize(7.5f).Bold().FontColor(Colors.White);
                    col.Item().PaddingTop(1).Text("Bank Institution:").FontSize(6.5f).FontColor("#94A3B8");
                    col.Item().Text("Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)").FontSize(7.5f).FontColor("#E2E8F0");
                });

                row.RelativeItem().Column(col =>
                {
                    col.Item().Text("IBAN (AED):").FontSize(6.5f).FontColor("#94A3B8");
                    col.Item().Text("AE48 0260 0000 1234 5678 901").FontSize(8f).Bold().FontColor(AccentGold);
                    col.Item().PaddingTop(1).Text("SWIFT / BIC Code:").FontSize(6.5f).FontColor("#94A3B8");
                    col.Item().Text("CBDUAE2X").FontSize(7.5f).FontColor("#E2E8F0");
                });
            });
        });
    }

    public static void ComposeSignatureArea(IContainer container, string companyName)
    {
        container.PaddingTop(10).Column(col =>
        {
            col.Item().Row(row =>
            {
                row.RelativeItem().Border(1).BorderColor(BorderColor).Background(LightBg).Padding(5).Column(c =>
                {
                    c.Item().AlignCenter().Text("Prepared By").FontSize(7f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(14).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().AlignCenter().Text("Service Administration").FontSize(6.5f).FontColor(MutedGray);
                });

                row.RelativeItem(0.12f); // Spacer

                row.RelativeItem().Border(1).BorderColor(BorderColor).Background(LightBg).Padding(5).Column(c =>
                {
                    c.Item().AlignCenter().Text("Reviewed By").FontSize(7f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(14).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().AlignCenter().Text("Finance Controller").FontSize(6.5f).FontColor(MutedGray);
                });

                row.RelativeItem(0.12f); // Spacer

                row.RelativeItem().Border(1).BorderColor(BorderColor).Background(LightBg).Padding(5).Column(c =>
                {
                    c.Item().AlignCenter().Text("Approved By").FontSize(7f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(14).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().AlignCenter().Text("General Management").FontSize(6.5f).FontColor(MutedGray);
                });

                row.RelativeItem(0.12f); // Spacer

                row.RelativeItem().Border(1).BorderColor(BorderColor).Background(LightBg).Padding(5).Column(c =>
                {
                    c.Item().AlignCenter().Text("Client Acceptance & Stamp").FontSize(7f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(14).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().AlignCenter().Text("Authorized Signature & Date").FontSize(6.5f).FontColor(MutedGray);
                });
            });
        });
    }

    public static void ComposeFooter(IContainer container)
    {
        container.AlignMiddle().Row(row =>
        {
            row.RelativeItem().Text("MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE")
                .FontSize(7f).FontColor(MutedGray);

            row.RelativeItem().AlignRight().Text(x =>
            {
                x.Span("Page ").FontSize(7f).FontColor(MutedGray);
                x.CurrentPageNumber().FontSize(7f).FontColor(MutedGray);
                x.Span(" of ").FontSize(7f).FontColor(MutedGray);
                x.TotalPages().FontSize(7f).FontColor(MutedGray);
            });
        });
    }
}
