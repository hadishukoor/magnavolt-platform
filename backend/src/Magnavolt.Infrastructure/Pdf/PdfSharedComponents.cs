using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using System;
using System.IO;
using System.Linq;

namespace Magnavolt.Infrastructure.Pdf;

public static class PdfSharedComponents
{
    // Official Corporate Brand Colors (Matching MAGNAVOLT Unified Design Language)
    public static readonly string NavyColor = "#0F172A";          // Primary Slate-900 / Magnavolt Navy
    public static readonly string BrandOrange = "#E09C47";        // Official MAGNAVOLT Brand Orange
    public static readonly string BrandOrangeHover = "#CD832A";   // Brand Orange Hover
    public static readonly string BrandOrangeDark = "#B87220";    // Brand Orange Dark
    public static readonly string BrandOrangeLight = "#FEF6EC";   // Brand Orange Light Fills
    public static readonly string BrandOrangeBorder = "#F6D9B4";  // Brand Orange Light Borders
    public static readonly string DarkGray = "#334155";           // Slate-700 Text
    public static readonly string MutedGray = "#64748B";          // Slate-500 Secondary Text
    public static readonly string MicroLabelColor = "#94A3B8";    // Slate-400 Card & Section Micro-labels
    public static readonly string LightBg = "#F8FAFC";            // Slate-50 Card & Row Fill
    public static readonly string BorderColor = "#E2E8F0";         // Slate-200 Border
    public static readonly string DarkBadgeFill = "#020617";       // Slate-950 Logo Badge Fill
    public static readonly string DarkBadgeBorder = "#1E293B";     // Slate-800 Logo Badge Border

    private static byte[]? GetLogoImageBytes()
    {
        try
        {
            var pathsToTry = new[]
            {
                "/Users/hadishukoor/Developer/client-projects/MAGNAVOLT LLC-SPC UAE/frontend/public/assets/logo/icon/icon.png",
                "/Users/hadishukoor/Developer/client-projects/MAGNAVOLT LLC-SPC UAE/assets/logo/icon/icon.png",
                Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "wwwroot", "assets", "logo", "icon", "icon.png"),
                Path.Combine(Directory.GetCurrentDirectory(), "frontend", "public", "assets", "logo", "icon", "icon.png"),
                Path.Combine(Directory.GetCurrentDirectory(), "..", "frontend", "public", "assets", "logo", "icon", "icon.png"),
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

    public static void ComposeHeader(
        IContainer container, 
        string companyName, 
        string companyAddress, 
        string tradeLicenseNumber, 
        string trnNumber, 
        string documentTitle, 
        string documentNumber, 
        DateTime issueDate,
        string? statusBadge = null,
        DateTime? dateOfSupply = null)
    {
        var logoBytes = GetLogoImageBytes();

        container.Column(col =>
        {
            col.Item().Background(NavyColor).Padding(10).Row(row =>
            {
                // Left Column: Logo (in dark badge) + Official Company Details
                row.RelativeItem(6.5f).AlignMiddle().Row(leftRow =>
                {
                    if (logoBytes != null && logoBytes.Length > 0)
                    {
                        leftRow.ConstantItem(40).PaddingRight(6).AlignMiddle().Height(34)
                            .CornerRadius(6)
                            .Background(DarkBadgeFill)
                            .Border(1)
                            .BorderColor(DarkBadgeBorder)
                            .Padding(3)
                            .AlignCenter()
                            .AlignMiddle()
                            .Image(logoBytes)
                            .FitArea();
                    }

                    leftRow.RelativeItem().AlignMiddle().Column(column =>
                    {
                        column.Item().Text(!string.IsNullOrWhiteSpace(companyName) ? companyName : "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C")
                            .FontSize(9f)
                            .ExtraBold()
                            .FontColor(Colors.White);

                        column.Item().Text("Commercial & Industrial Machinery Engineering Services")
                            .FontSize(7f)
                            .SemiBold()
                            .FontColor(BrandOrange);

                        if (!string.IsNullOrWhiteSpace(companyAddress))
                        {
                            column.Item().Text(companyAddress)
                                .FontSize(6.5f)
                                .FontColor("#94A3B8");
                        }

                        var licText = !string.IsNullOrWhiteSpace(tradeLicenseNumber) ? $"Commercial License: {tradeLicenseNumber}" : "Commercial License: CN-6650361";
                        var regText = !string.IsNullOrWhiteSpace(trnNumber) ? $"TRN: {trnNumber}  |  {licText}" : licText;

                        column.Item().Text(regText)
                            .FontSize(6.5f)
                            .SemiBold()
                            .FontColor("#CBD5E1");
                    });
                });

                // Right Column: Document Type Pill Badge & Identification Number
                row.RelativeItem(6f).AlignMiddle().Column(column =>
                {
                    var isInvoice = documentTitle.Contains("INVOICE", StringComparison.OrdinalIgnoreCase);
                    var isCommercial = documentTitle.StartsWith("COMMERCIAL QUOTATION", StringComparison.OrdinalIgnoreCase);

                    var badgeBg = isInvoice ? "#064E3B" : (isCommercial ? "#241607" : "#1E293B");
                    var badgeBorder = isInvoice ? "#059669" : (isCommercial ? BrandOrangeDark : "#334155");
                    var badgeFg = isInvoice ? "#34D399" : BrandOrange;

                    column.Item().AlignRight().Row(bRow =>
                    {
                        bRow.AutoItem()
                            .CornerRadius(10)
                            .Background(badgeBg)
                            .Border(1)
                            .BorderColor(badgeBorder)
                            .PaddingHorizontal(7)
                            .PaddingVertical(2f)
                            .Text(documentTitle.ToUpperInvariant())
                            .FontSize(6.5f)
                            .ExtraBold()
                            .FontColor(badgeFg);

                        if (!string.IsNullOrWhiteSpace(statusBadge))
                        {
                            bRow.AutoItem()
                                .PaddingLeft(4)
                                .CornerRadius(10)
                                .Background("#1E293B")
                                .Border(1)
                                .BorderColor("#334155")
                                .PaddingHorizontal(5)
                                .PaddingVertical(2f)
                                .Text(statusBadge.ToUpperInvariant())
                                .FontSize(6.5f)
                                .SemiBold()
                                .FontColor("#E2E8F0");
                        }
                    });

                    column.Item().PaddingTop(2).AlignRight().Text(documentNumber)
                        .FontSize(12.5f)
                        .ExtraBold()
                        .FontColor(Colors.White);

                    column.Item().AlignRight().Row(dtRow =>
                    {
                        dtRow.AutoItem().Text($"Issue Date: {issueDate:dd MMM yyyy}")
                            .FontSize(7f)
                            .FontColor("#94A3B8");

                        if (dateOfSupply.HasValue && isInvoice)
                        {
                            dtRow.AutoItem().Text($"  •  Supply: {dateOfSupply.Value:dd MMM yyyy}")
                                .FontSize(7f)
                                .SemiBold()
                                .FontColor(BrandOrange);
                        }
                    });
                });
            });

            // Official Brand Orange Accent Line
            col.Item().Height(2.5f).Background(BrandOrange);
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
        string? serviceAddress = null,
        DateTime? expiryOrDueDate = null,
        DateTime? dateOfSupply = null,
        bool isInvoice = false,
        string? assignedSpecialist = null)
    {
        container.PaddingVertical(4).Row(row =>
        {
            // Left Box: Customer Bill-To Details (Rounded Card)
            row.RelativeItem(1)
                .CornerRadius(6)
                .Border(1)
                .BorderColor(BorderColor)
                .Background(LightBg)
                .Padding(10)
                .Column(column =>
                {
                    column.Item().PaddingBottom(2).Text("CLIENT / CUSTOMER INFORMATION").FontSize(6.5f).Bold().FontColor(MicroLabelColor);
                    
                    var mainClientHeading = !string.IsNullOrWhiteSpace(companyName) 
                        ? companyName 
                        : (!string.IsNullOrWhiteSpace(customerName) ? customerName : "Valued Commercial Client");
                    column.Item().Text(mainClientHeading).FontSize(8.5f).Bold().FontColor(NavyColor);

                    if (!string.IsNullOrWhiteSpace(companyName) && !string.IsNullOrWhiteSpace(customerName) && !companyName.Equals(customerName, StringComparison.OrdinalIgnoreCase))
                    {
                        column.Item().Text($"Attention: {customerName}").FontSize(7.5f).SemiBold().FontColor(DarkGray);
                    }

                    column.Item().PaddingTop(4).LineHorizontal(0.5f).LineColor("#E2E8F0");

                    column.Item().PaddingTop(3).Column(detailsCol =>
                    {
                        var contactParts = new[] { phone, email }.Where(s => !string.IsNullOrWhiteSpace(s)).ToList();
                        if (contactParts.Any())
                        {
                            detailsCol.Item().Row(r =>
                            {
                                r.ConstantItem(40).Text("Contact:").FontSize(7f).FontColor("#94A3B8");
                                r.RelativeItem().Text(string.Join(" | ", contactParts)).FontSize(7f).FontColor(DarkGray);
                            });
                        }

                        if (!string.IsNullOrWhiteSpace(serviceAddress))
                        {
                            detailsCol.Item().PaddingTop(1.5f).Row(r =>
                            {
                                r.ConstantItem(40).Text("Site:").FontSize(7f).FontColor("#94A3B8");
                                r.RelativeItem().Text(serviceAddress).FontSize(7f).FontColor(DarkGray);
                            });
                        }

                        var trnVal = !string.IsNullOrWhiteSpace(customerTrn) ? $"{customerTrn} (Registered Corporate Account)" : "Not provided";
                        detailsCol.Item().PaddingTop(1.5f).Row(r =>
                        {
                            r.ConstantItem(40).Text("Client TRN:").FontSize(7f).FontColor("#94A3B8");
                            r.RelativeItem().Text(trnVal).FontSize(7f).FontColor(DarkGray);
                        });
                    });
                });

            row.ConstantItem(10); // Spacer

            // Right Box: Workflow Traceability & Document Metadata (Rounded Card)
            row.RelativeItem(1)
                .CornerRadius(6)
                .Border(1)
                .BorderColor(BorderColor)
                .Background(LightBg)
                .Padding(10)
                .Column(column =>
                {
                    column.Item().PaddingBottom(2).Text("DOCUMENT & WORKFLOW TRACEABILITY").FontSize(6.5f).Bold().FontColor(MicroLabelColor);
                    
                    if (!string.IsNullOrWhiteSpace(serviceRequestRef))
                    {
                        column.Item().Row(r =>
                        {
                            r.AutoItem().Text("Linked Service Ticket: ").FontSize(7f).FontColor("#64748B");
                            r.RelativeItem().AlignRight().Text(serviceRequestRef).FontSize(7.5f).Bold().FontColor(NavyColor);
                        });
                    }

                    column.Item().PaddingTop(4).LineHorizontal(0.5f).LineColor("#E2E8F0");

                    column.Item().PaddingTop(3).Column(detailsCol =>
                    {
                        if (!string.IsNullOrWhiteSpace(quotationRef) && isInvoice)
                        {
                            detailsCol.Item().Row(r =>
                            {
                                r.AutoItem().Text("Source Quotation Ref:").FontSize(7f).FontColor("#64748B");
                                r.RelativeItem().AlignRight().Text(quotationRef).FontSize(7f).SemiBold().FontColor(DarkGray);
                            });
                        }

                        var specText = !string.IsNullOrWhiteSpace(assignedSpecialist) ? assignedSpecialist : "Unassigned";
                        detailsCol.Item().PaddingTop(1.5f).Row(r =>
                        {
                            r.AutoItem().Text("Assigned Specialist:").FontSize(7f).FontColor("#64748B");
                            r.RelativeItem().AlignRight().Text(specText).FontSize(7f).SemiBold().FontColor(DarkGray);
                        });

                        if (!string.IsNullOrWhiteSpace(paymentTerms))
                        {
                            detailsCol.Item().PaddingTop(1.5f).Row(r =>
                            {
                                r.AutoItem().Text("Payment Terms:").FontSize(7f).FontColor("#64748B");
                                r.RelativeItem().AlignRight().Text(paymentTerms).FontSize(7f).SemiBold().FontColor(DarkGray);
                            });
                        }

                        if (expiryOrDueDate.HasValue)
                        {
                            var label = isInvoice ? "Payment Due Date:" : "Valid Until / Expiry:";
                            detailsCol.Item().PaddingTop(1.5f).Row(r =>
                            {
                                r.AutoItem().Text(label).FontSize(7f).FontColor("#64748B");
                                r.RelativeItem().AlignRight().Text($"{expiryOrDueDate.Value:dd MMM yyyy}").FontSize(7f).FontColor(DarkGray);
                            });
                        }

                        detailsCol.Item().PaddingTop(1.5f).Row(r =>
                        {
                            r.AutoItem().Text("Transaction Currency:").FontSize(7f).FontColor("#64748B");
                            r.RelativeItem().AlignRight().Text("AED (United Arab Emirates Dirham)").FontSize(7f).Bold().FontColor(DarkGray);
                        });
                    });
                });
        });
    }

    public static void ComposeCommercialBillTo(
        IContainer container,
        string customerName,
        string? companyName,
        string phone,
        string email,
        string? customerReference,
        string quotationNumber,
        string? serviceAddress,
        DateTime? validUntil)
    {
        container.PaddingVertical(5).Row(row =>
        {
            // Left Box: Customer / Party Details (Rounded Card)
            row.RelativeItem(1)
                .CornerRadius(8)
                .Border(1)
                .BorderColor(BorderColor)
                .Background(LightBg)
                .Padding(8)
                .Column(column =>
                {
                    column.Item().Text("TO / CUSTOMER / COMPANY DETAILS").FontSize(6.5f).Bold().FontColor(MicroLabelColor);

                    var mainClientHeading = !string.IsNullOrWhiteSpace(companyName)
                        ? companyName
                        : (!string.IsNullOrWhiteSpace(customerName) ? customerName : "Valued Client");
                    column.Item().Text(mainClientHeading).FontSize(8.5f).Bold().FontColor(NavyColor);

                    if (!string.IsNullOrWhiteSpace(companyName) && !string.IsNullOrWhiteSpace(customerName) && !companyName.Equals(customerName, StringComparison.OrdinalIgnoreCase))
                    {
                        column.Item().Text($"Attention / Contact: {customerName}").FontSize(7.5f).SemiBold().FontColor(DarkGray);
                    }

                    var contactParts = new[] { phone, email }.Where(s => !string.IsNullOrWhiteSpace(s)).ToList();
                    if (contactParts.Any())
                    {
                        column.Item().Text($"Contact: {string.Join(" | ", contactParts)}").FontSize(7f).FontColor(DarkGray);
                    }

                    if (!string.IsNullOrWhiteSpace(serviceAddress))
                    {
                        column.Item().Text($"Address / Site: {serviceAddress}").FontSize(7f).FontColor(DarkGray);
                    }
                });

            row.ConstantItem(8); // Spacer

            // Right Box: Commercial Document Details (Rounded Card)
            row.RelativeItem(1)
                .CornerRadius(8)
                .Border(1)
                .BorderColor(BorderColor)
                .Background(LightBg)
                .Padding(8)
                .Column(column =>
                {
                    column.Item().Text("COMMERCIAL DOCUMENT DETAILS").FontSize(6.5f).Bold().FontColor(MicroLabelColor);
                    column.Item().Text($"Quotation No: {quotationNumber}").FontSize(8f).Bold().FontColor(NavyColor);

                    if (!string.IsNullOrWhiteSpace(customerReference))
                    {
                        column.Item().Text($"Customer Reference: {customerReference}").FontSize(7f).SemiBold().FontColor(DarkGray);
                    }

                    if (validUntil.HasValue)
                    {
                        column.Item().Text($"Valid Until: {validUntil.Value:dd MMM yyyy}").FontSize(7f).FontColor(DarkGray);
                    }

                    column.Item().Text("Currency: AED (United Arab Emirates Dirham)").FontSize(7f).FontColor(DarkGray);
                });
        });
    }

    public static void ComposeProjectRemarks(
        IContainer container, 
        string? engineerName, 
        string? duration, 
        string? scopeSummary, 
        string? diagnosticFindings,
        string? recommendedScope,
        string? warrantyTerms)
    {
        var rawScope = !string.IsNullOrWhiteSpace(recommendedScope) ? recommendedScope : scopeSummary;
        string? effectiveScope = null;
        if (!string.IsNullOrWhiteSpace(rawScope))
        {
            var cleaned = rawScope.Trim();
            if (cleaned.Contains("Diagnostic Findings:", StringComparison.OrdinalIgnoreCase))
            {
                var idx = cleaned.IndexOf("Diagnostic Findings:", StringComparison.OrdinalIgnoreCase);
                cleaned = cleaned.Substring(0, idx).Trim();
            }
            if (cleaned.StartsWith("Recommended Scope:", StringComparison.OrdinalIgnoreCase))
            {
                cleaned = cleaned.Substring("Recommended Scope:".Length).Trim();
            }
            effectiveScope = cleaned;
        }

        if (string.IsNullOrWhiteSpace(diagnosticFindings) && string.IsNullOrWhiteSpace(effectiveScope) && string.IsNullOrWhiteSpace(warrantyTerms))
        {
            return;
        }

        container.PaddingVertical(3)
            .CornerRadius(8)
            .Border(1)
            .BorderColor(BorderColor)
            .Background(LightBg)
            .Padding(7)
            .Column(col =>
            {
                col.Item().Row(r =>
                {
                    r.RelativeItem().Text("PROJECT SCOPE & TECHNICAL SPECIFICATIONS").FontSize(6.5f).Bold().FontColor(MicroLabelColor);
                    if (!string.IsNullOrWhiteSpace(engineerName))
                    {
                        r.RelativeItem().AlignRight().Text($"Lead Engineer: {engineerName}").FontSize(6.5f).SemiBold().FontColor(DarkGray);
                    }
                });
                
                if (!string.IsNullOrWhiteSpace(diagnosticFindings))
                {
                    col.Item().PaddingTop(2).Text(t =>
                    {
                        t.Span("Diagnostic Findings: ").Bold().FontColor(NavyColor).FontSize(7f);
                        t.Span(diagnosticFindings).FontColor(DarkGray).FontSize(7f);
                    });
                }

                if (!string.IsNullOrWhiteSpace(effectiveScope))
                {
                    col.Item().PaddingTop(2).Text(t =>
                    {
                        t.Span("Scope of Work: ").Bold().FontColor(NavyColor).FontSize(7f);
                        t.Span(effectiveScope).FontColor(DarkGray).FontSize(7f);
                    });
                }

                if (!string.IsNullOrWhiteSpace(warrantyTerms))
                {
                    col.Item().PaddingTop(2).Text(t =>
                    {
                        t.Span("Warranty Terms: ").Bold().FontColor(BrandOrange).FontSize(7f);
                        t.Span(warrantyTerms).SemiBold().FontColor(DarkGray).FontSize(7f);
                    });
                }
            });
    }

    public static void ComposeCommercialTotals(
        IContainer container, 
        decimal subtotal, 
        decimal discount, 
        decimal taxableSubtotal, 
        bool isVatApplied, 
        decimal vatRate, 
        decimal vatAmount, 
        decimal grandTotal, 
        decimal paidAmount = 0m, 
        decimal balanceDue = 0m,
        bool isInvoice = false,
        decimal sparePartsSubtotal = 0m,
        decimal laborSubtotal = 0m)
    {
        container.AlignRight().Width(240).Column(column =>
        {
            column.Item()
                .CornerRadius(8)
                .Border(1)
                .BorderColor(BorderColor)
                .Background(LightBg)
                .Padding(7)
                .Column(inner =>
                {
                    if (sparePartsSubtotal > 0)
                    {
                        inner.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Spare Parts Subtotal:").FontSize(7f).FontColor(DarkGray);
                            r.RelativeItem().AlignRight().Text($"{sparePartsSubtotal:N2} AED").FontSize(7f).SemiBold().FontColor(NavyColor);
                        });
                    }

                    if (laborSubtotal > 0)
                    {
                        inner.Item().Row(r =>
                        {
                            r.RelativeItem().Text(isInvoice ? "Services Subtotal:" : "Labor / Service Charges:").FontSize(7f).FontColor(DarkGray);
                            r.RelativeItem().AlignRight().Text($"{laborSubtotal:N2} AED").FontSize(7f).SemiBold().FontColor(NavyColor);
                        });
                    }

                    // Subtotal
                    inner.Item().Row(r =>
                    {
                        r.RelativeItem().Text("Gross Subtotal:").FontSize(7.5f).FontColor(DarkGray);
                        r.RelativeItem().AlignRight().Text($"{subtotal:N2} AED").FontSize(7.5f).Bold().FontColor(NavyColor);
                    });

                    // Discount (if any)
                    if (discount > 0)
                    {
                        inner.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Commercial Discount:").FontSize(7.5f).FontColor(DarkGray);
                            r.RelativeItem().AlignRight().Text($"-{discount:N2} AED").FontSize(7.5f).SemiBold().FontColor("#DC2626");
                        });

                        inner.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Taxable Subtotal:").FontSize(7.5f).FontColor(DarkGray);
                            r.RelativeItem().AlignRight().Text($"{taxableSubtotal:N2} AED").FontSize(7.5f).SemiBold().FontColor(NavyColor);
                        });
                    }

                    // VAT (5% or Exempt)
                    if (isVatApplied && vatAmount > 0)
                    {
                        inner.Item().Row(r =>
                        {
                            r.RelativeItem().Row(vRow =>
                            {
                                vRow.AutoItem().Text($"UAE VAT ({vatRate:0.##}%):").FontSize(7.5f).FontColor(DarkGray);
                                vRow.AutoItem().PaddingLeft(3).CornerRadius(4).Background("#D1FAE5").PaddingHorizontal(3).PaddingVertical(1)
                                    .Text("5% APPLIED").FontSize(5.5f).ExtraBold().FontColor("#065F46");
                            });
                            r.RelativeItem().AlignRight().Text($"+{vatAmount:N2} AED").FontSize(7.5f).SemiBold().FontColor(NavyColor);
                        });
                    }
                    else
                    {
                        inner.Item().Row(r =>
                        {
                            r.RelativeItem().Text("UAE VAT:").FontSize(7f).FontColor(MutedGray);
                            r.RelativeItem().AlignRight().Text("0.00 AED (Zero / Exempt)").FontSize(7f).FontColor(MutedGray);
                        });
                    }

                    // Grand Total Banner (Rounded dark container with brand orange amount)
                    inner.Item().PaddingTop(3)
                        .CornerRadius(6)
                        .Background(NavyColor)
                        .Padding(6)
                        .Row(r =>
                        {
                            var label = isInvoice ? "TOTAL AMOUNT PAYABLE:" : "GRAND TOTAL:";
                            r.RelativeItem().Text(label).FontSize(8f).Bold().FontColor(Colors.White);
                            r.RelativeItem().AlignRight().Text($"{grandTotal:N2} AED").FontSize(9.5f).ExtraBold().FontColor(BrandOrange);
                        });

                    // Invoice Paid & Outstanding (if applicable)
                    if (isInvoice)
                    {
                        inner.Item().PaddingTop(3).Row(r =>
                        {
                            r.RelativeItem().Text("Amount Settled (Paid):").FontSize(7f).SemiBold().FontColor(DarkGray);
                            r.RelativeItem().AlignRight().Text($"{paidAmount:N2} AED").FontSize(7f).SemiBold().FontColor("#059669");
                        });

                        inner.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Outstanding Balance Due:").FontSize(7.5f).Bold().FontColor(NavyColor);
                            r.RelativeItem().AlignRight().Text($"{balanceDue:N2} AED").FontSize(8f).Bold().FontColor(balanceDue > 0 ? "#DC2626" : NavyColor);
                        });
                    }
                });
        });
    }

    public static void ComposeCommercialQuotationTotals(
        IContainer container,
        decimal subtotal,
        decimal discount,
        decimal grandTotal)
    {
        container.AlignRight().Width(230)
            .CornerRadius(8)
            .Border(1)
            .BorderColor(BorderColor)
            .Background(LightBg)
            .Padding(7)
            .Column(inner =>
            {
                inner.Item().Text("COMMERCIAL FINANCIAL SUMMARY").FontSize(6.5f).Bold().FontColor(MicroLabelColor);

                // Subtotal
                inner.Item().PaddingTop(2).Row(r =>
                {
                    r.RelativeItem().Text("Subtotal:").FontSize(7.5f).FontColor(DarkGray);
                    r.RelativeItem().AlignRight().Text($"{subtotal:N2} AED").FontSize(7.5f).Bold().FontColor(NavyColor);
                });

                // Discount (only if applicable)
                if (discount > 0)
                {
                    inner.Item().Row(r =>
                    {
                        r.RelativeItem().Text("Discount:").FontSize(7.5f).FontColor(DarkGray);
                        r.RelativeItem().AlignRight().Text($"-{discount:N2} AED").FontSize(7.5f).SemiBold().FontColor("#DC2626");
                    });
                }

                // Grand Total Banner
                inner.Item().PaddingTop(3)
                    .CornerRadius(6)
                    .Background(NavyColor)
                    .Padding(6)
                    .Row(r =>
                    {
                        r.RelativeItem().Text("GRAND TOTAL:").FontSize(8f).Bold().FontColor(Colors.White);
                        r.RelativeItem().AlignRight().Text($"{grandTotal:N2} AED").FontSize(9.5f).ExtraBold().FontColor(BrandOrange);
                    });
            });
    }

    public static void ComposePaymentRemittance(IContainer container, string bankName, string accountName, string iban, string swiftCode)
    {
        if (string.IsNullOrWhiteSpace(iban)) return;

        container.PaddingTop(4)
            .CornerRadius(8)
            .Background(NavyColor)
            .Border(1)
            .BorderColor("#1E293B")
            .Padding(7)
            .Column(c =>
            {
                c.Item().Row(r =>
                {
                    r.RelativeItem().Text("BANK PAYMENT REMITTANCE DETAILS (UAE)").FontSize(6.5f).Bold().FontColor(BrandOrange);
                    r.RelativeItem().AlignRight().Text("Official Corporate Settlement Account").FontSize(6f).FontColor("#94A3B8");
                });

                c.Item().PaddingVertical(2).LineHorizontal(0.5f).LineColor("#1E293B");

                c.Item().Row(row =>
                {
                    row.RelativeItem().Column(col =>
                    {
                        if (!string.IsNullOrWhiteSpace(accountName))
                        {
                            col.Item().Text("Beneficiary Account Name:").FontSize(6f).FontColor("#94A3B8");
                            col.Item().Text(accountName).FontSize(7f).Bold().FontColor(Colors.White);
                        }
                        if (!string.IsNullOrWhiteSpace(bankName))
                        {
                            col.Item().PaddingTop(1).Text("Bank Institution:").FontSize(6f).FontColor("#94A3B8");
                            col.Item().Text(bankName).FontSize(7f).FontColor("#E2E8F0");
                        }
                    });

                    row.RelativeItem().Column(col =>
                    {
                        col.Item().Text("IBAN (AED):").FontSize(6f).FontColor("#94A3B8");
                        col.Item().Text(iban).FontSize(7.5f).Bold().FontColor(BrandOrange);
                        if (!string.IsNullOrWhiteSpace(swiftCode))
                        {
                            col.Item().PaddingTop(1).Text("SWIFT / BIC Code:").FontSize(6f).FontColor("#94A3B8");
                            col.Item().Text(swiftCode).FontSize(7f).FontColor("#E2E8F0");
                        }
                    });
                });
            });
    }

    public static void ComposePaidReceiptBanner(IContainer container, string? paymentMethod, DateTime? paymentDate, string? paymentRef, decimal amountPaid, bool isFullyPaid = true)
    {
        if (amountPaid <= 0) return;

        container.PaddingTop(4)
            .CornerRadius(8)
            .Background("#ECFDF5")
            .Border(1)
            .BorderColor("#A7F3D0")
            .Padding(7)
            .Row(row =>
            {
                row.RelativeItem().Column(col =>
                {
                    var statusText = "OFFICIAL PAYMENT SETTLEMENT RECEIPT";
                    var badgeLabel = isFullyPaid ? "PAID" : "PARTIAL";
                    col.Item().Row(stRow =>
                    {
                        stRow.AutoItem().Text(statusText).FontSize(6.5f).Bold().FontColor("#065F46");
                        stRow.AutoItem().PaddingLeft(4).CornerRadius(4).Background("#D1FAE5").PaddingHorizontal(3).PaddingVertical(1)
                            .Text(badgeLabel).FontSize(5.5f).ExtraBold().FontColor("#065F46");
                    });
                    col.Item().PaddingTop(1).Text($"Settled Amount: {amountPaid:N2} AED  |  Payment Method: {paymentMethod ?? "Immediate Settlement"}").FontSize(7f).FontColor("#047857");
                });

                if (paymentDate.HasValue || !string.IsNullOrWhiteSpace(paymentRef))
                {
                    row.RelativeItem().AlignRight().Column(col =>
                    {
                        if (paymentDate.HasValue)
                        {
                            col.Item().Text($"Settlement Date: {paymentDate.Value:dd MMM yyyy}").FontSize(6.5f).FontColor("#047857");
                        }
                        if (!string.IsNullOrWhiteSpace(paymentRef))
                        {
                            col.Item().Text($"Ref / Auth Code: {paymentRef}").FontSize(6.5f).FontColor("#065F46");
                        }
                    });
                }
            });
    }

    /// <summary>
    /// Simplified 2-Block Authorization Section (CREATED BY | APPROVED BY)
    /// Replaces legacy 4-box layout with clean, dynamic, non-fabricated authorization cards.
    /// </summary>
    public static void ComposeSignatureArea(
        IContainer container, 
        string? preparedName, 
        string? preparedRole, 
        string? approvedName = null, 
        string? approvedRole = null,
        bool isInvoice = false)
    {
        container.PaddingTop(8).Row(row =>
        {
            // Left Box: CREATED BY
            row.RelativeItem(1)
                .CornerRadius(8)
                .Border(1)
                .BorderColor(BorderColor)
                .Background(LightBg)
                .Padding(8)
                .Column(c =>
                {
                    c.Item().Text("CREATED BY").FontSize(6.5f).Bold().FontColor(MicroLabelColor);
                    
                    var creator = !string.IsNullOrWhiteSpace(preparedName) 
                        ? preparedName 
                        : "Authorized Technical Specialist";
                    c.Item().PaddingTop(2).Text(creator).FontSize(8f).Bold().FontColor(NavyColor);
                    
                    if (!string.IsNullOrWhiteSpace(preparedRole))
                    {
                        c.Item().Text(preparedRole).FontSize(6.5f).FontColor(MutedGray);
                    }

                    c.Item().PaddingTop(14).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().PaddingTop(2).Text("Authorized Signature").FontSize(6f).FontColor(MicroLabelColor);
                });

            row.ConstantItem(10); // Spacer

            // Right Box: APPROVED BY
            row.RelativeItem(1)
                .CornerRadius(8)
                .Border(1)
                .BorderColor(BorderColor)
                .Background(LightBg)
                .Padding(8)
                .Column(c =>
                {
                    c.Item().Text("APPROVED BY").FontSize(6.5f).Bold().FontColor(MicroLabelColor);
                    
                    var approver = !string.IsNullOrWhiteSpace(approvedName) && !approvedName.Equals("Authorized Representative", StringComparison.OrdinalIgnoreCase) && !approvedName.Equals("Mohammed Al-Amri", StringComparison.OrdinalIgnoreCase)
                        ? approvedName 
                        : "BASHEER MUKKUVACHERI";
                    c.Item().PaddingTop(2).Text(approver).FontSize(8f).Bold().FontColor(NavyColor);
                    
                    var appRole = !string.IsNullOrWhiteSpace(approvedRole) && !approvedRole.Equals("Management", StringComparison.OrdinalIgnoreCase)
                        ? approvedRole 
                        : "Managing Director";
                    c.Item().Text(appRole).FontSize(6.5f).FontColor(MutedGray);

                    c.Item().PaddingTop(14).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().PaddingTop(2).Text("Signature & Company Stamp").FontSize(6f).FontColor(MicroLabelColor);
                });
        });
    }

    public static void ComposeFooter(IContainer container, string companyName, string companyAddress)
    {
        container.AlignMiddle().Row(row =>
        {
            var addr = !string.IsNullOrWhiteSpace(companyAddress) ? companyAddress : "Musaffah 32, Abu Dhabi, United Arab Emirates";
            var footerText = $"{companyName}  |  {addr}  |  +971 55 962 0032  |  info@magnavoltuae.com";
            row.RelativeItem().Text(footerText)
                .FontSize(6.5f).FontColor(MutedGray);

            row.RelativeItem().AlignRight().Text(x =>
            {
                x.Span("Page ").FontSize(6.5f).FontColor(MutedGray);
                x.CurrentPageNumber().FontSize(6.5f).FontColor(MutedGray);
                x.Span(" of ").FontSize(6.5f).FontColor(MutedGray);
                x.TotalPages().FontSize(6.5f).FontColor(MutedGray);
            });
        });
    }
}
