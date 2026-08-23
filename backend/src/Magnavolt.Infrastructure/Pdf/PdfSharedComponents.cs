using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using System;
using System.IO;
using System.Linq;

namespace Magnavolt.Infrastructure.Pdf;

public static class PdfSharedComponents
{
    // Official Corporate Brand Colors (Matching MAGNAVOLT Enterprise Style Guide)
    public static readonly string NavyColor = "#102033";      // Primary Corporate Navy
    public static readonly string AccentGold = "#DE9843";     // Primary Accent Gold / Amber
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
                "/Users/hadishukoor/Developer/client-projects/MAGNAVOLT LLC-SPC UAE/frontend/public/assets/logo/primary/primary.png",
                "/Users/hadishukoor/Developer/client-projects/MAGNAVOLT LLC-SPC UAE/assets/logo/primary/primary.png",
                Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "wwwroot", "assets", "logo", "primary", "primary.png"),
                Path.Combine(Directory.GetCurrentDirectory(), "frontend", "public", "assets", "logo", "primary", "primary.png"),
                Path.Combine(Directory.GetCurrentDirectory(), "..", "frontend", "public", "assets", "logo", "primary", "primary.png")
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
                // Left Column: Logo + Official Enterprise Header & Legal Registration
                row.RelativeItem(7).Row(leftRow =>
                {
                    if (logoBytes != null && logoBytes.Length > 0)
                    {
                        leftRow.ConstantItem(120).Height(38).Image(logoBytes).FitArea();
                        leftRow.ConstantItem(8); // Spacer
                    }

                    leftRow.RelativeItem().Column(column =>
                    {
                        column.Item().Text(!string.IsNullOrWhiteSpace(companyName) ? companyName : "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C")
                            .FontSize(10f)
                            .ExtraBold()
                            .FontColor(Colors.White);

                        column.Item().Text("Commercial & Industrial Machinery Engineering Services")
                            .FontSize(7.5f)
                            .SemiBold()
                            .FontColor(AccentGold);

                        if (!string.IsNullOrWhiteSpace(companyAddress))
                        {
                            column.Item().Text(companyAddress)
                                .FontSize(7f)
                                .FontColor("#94A3B8");
                        }

                        var trnText = !string.IsNullOrWhiteSpace(trnNumber) ? $"TRN: {trnNumber}" : "TRN: 100492817200003";
                        var licText = !string.IsNullOrWhiteSpace(tradeLicenseNumber) ? $"Trade License: {tradeLicenseNumber}" : "Trade License: CN-1092834";
                        var regText = $"{trnText}  |  {licText}";

                        column.Item().Text(regText)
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

                    column.Item().AlignRight().Row(bRow =>
                    {
                        bRow.AutoItem().Background(badgeBg).PaddingHorizontal(6).PaddingVertical(2).Text(documentTitle.ToUpperInvariant())
                            .FontSize(7.5f)
                            .ExtraBold()
                            .FontColor(badgeFg);

                        if (!string.IsNullOrWhiteSpace(statusBadge))
                        {
                            bRow.AutoItem().PaddingLeft(4).Background("#1E293B").PaddingHorizontal(5).PaddingVertical(2).Text(statusBadge.ToUpperInvariant())
                                .FontSize(7f)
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
                            .FontSize(7.5f)
                            .FontColor("#94A3B8");

                        if (dateOfSupply.HasValue && isInvoice)
                        {
                            dtRow.AutoItem().Text($"  •  Supply: {dateOfSupply.Value:dd MMM yyyy}")
                                .FontSize(7.5f)
                                .SemiBold()
                                .FontColor(AccentGold);
                        }
                    });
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
        string? serviceAddress = null,
        DateTime? expiryOrDueDate = null,
        DateTime? dateOfSupply = null,
        bool isInvoice = false,
        string? assignedSpecialist = null)
    {
        container.PaddingVertical(6).Row(row =>
        {
            // Left Box: Customer Bill-To Details
            row.RelativeItem(6).Border(1).BorderColor(BorderColor).Background(LightBg).Padding(6).Column(column =>
            {
                column.Item().Text("CLIENT / CUSTOMER INFORMATION").FontSize(7f).Bold().FontColor(MutedGray);
                
                var mainClientHeading = !string.IsNullOrWhiteSpace(companyName) 
                    ? companyName 
                    : (!string.IsNullOrWhiteSpace(customerName) ? customerName : "Valued Commercial Client");
                column.Item().Text(mainClientHeading).FontSize(9f).Bold().FontColor(NavyColor);

                if (!string.IsNullOrWhiteSpace(companyName) && !string.IsNullOrWhiteSpace(customerName) && !companyName.Equals(customerName, StringComparison.OrdinalIgnoreCase))
                {
                    column.Item().Text($"Attention: {customerName}").FontSize(8f).SemiBold().FontColor(DarkGray);
                }

                var contactParts = new[] { phone, email }.Where(s => !string.IsNullOrWhiteSpace(s)).ToList();
                if (contactParts.Any())
                {
                    column.Item().Text($"Contact: {string.Join(" | ", contactParts)}").FontSize(7.5f).FontColor(DarkGray);
                }

                if (!string.IsNullOrWhiteSpace(serviceAddress))
                {
                    column.Item().Text($"Site: {serviceAddress}").FontSize(7.5f).FontColor(DarkGray);
                }

                if (!string.IsNullOrWhiteSpace(customerTrn))
                {
                    column.Item().Text($"Client TRN: {customerTrn} (Registered Corporate Account)").FontSize(7.5f).SemiBold().FontColor(DarkGray);
                }
                else
                {
                    column.Item().Text("Client TRN: Not provided").FontSize(7f).FontColor(MutedGray);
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
                if (!string.IsNullOrWhiteSpace(quotationRef) && isInvoice)
                {
                    column.Item().Text($"Source Quotation Ref: {quotationRef}").FontSize(8f).SemiBold().FontColor(DarkGray);
                }

                var specialist = !string.IsNullOrWhiteSpace(assignedSpecialist) ? assignedSpecialist : "Ahmed Rahman (Senior Specialist)";
                column.Item().Text($"Assigned Specialist: {specialist}").FontSize(7.5f).FontColor(DarkGray);

                if (!string.IsNullOrWhiteSpace(paymentTerms))
                {
                    column.Item().Text($"Payment Terms: {paymentTerms}").FontSize(8f).SemiBold().FontColor(DarkGray);
                }

                if (expiryOrDueDate.HasValue)
                {
                    var label = isInvoice ? "Payment Due Date:" : "Valid Until / Expiry:";
                    column.Item().Text($"{label} {expiryOrDueDate.Value:dd MMM yyyy}").FontSize(7.5f).FontColor(DarkGray);
                }

                column.Item().Text("Transaction Currency: AED (United Arab Emirates Dirham)").FontSize(7.5f).FontColor(DarkGray);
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
        var effectiveScope = !string.IsNullOrWhiteSpace(scopeSummary) ? scopeSummary : recommendedScope;
        if (string.IsNullOrWhiteSpace(diagnosticFindings) && string.IsNullOrWhiteSpace(effectiveScope) && string.IsNullOrWhiteSpace(warrantyTerms))
        {
            return;
        }

        container.PaddingVertical(4).Border(1).BorderColor(BorderColor).Background(LightBg).Padding(6).Column(col =>
        {
            col.Item().Row(r =>
            {
                r.RelativeItem().Text("PROJECT SCOPE & TECHNICAL SPECIFICATIONS").FontSize(7f).Bold().FontColor(NavyColor);
                if (!string.IsNullOrWhiteSpace(engineerName))
                {
                    r.RelativeItem().AlignRight().Text($"Lead Engineer: {engineerName}").FontSize(7f).SemiBold().FontColor(DarkGray);
                }
            });
            
            if (!string.IsNullOrWhiteSpace(diagnosticFindings))
            {
                col.Item().PaddingTop(2).Text(t =>
                {
                    t.Span("Diagnostic Findings: ").Bold().FontColor(NavyColor).FontSize(7.5f);
                    t.Span(diagnosticFindings).FontColor(DarkGray).FontSize(7.5f);
                });
            }

            if (!string.IsNullOrWhiteSpace(effectiveScope))
            {
                col.Item().PaddingTop(2).Text(t =>
                {
                    t.Span("Scope of Work: ").Bold().FontColor(NavyColor).FontSize(7.5f);
                    t.Span(effectiveScope).FontColor(DarkGray).FontSize(7.5f);
                });
            }

            if (!string.IsNullOrWhiteSpace(warrantyTerms))
            {
                col.Item().PaddingTop(2).Text(t =>
                {
                    t.Span("Warranty Terms: ").Bold().FontColor(AccentGold).FontSize(7.5f);
                    t.Span(warrantyTerms).SemiBold().FontColor(DarkGray).FontSize(7.5f);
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
        container.AlignRight().Width(260).Column(column =>
        {
            column.Item().Border(1).BorderColor(BorderColor).Background(LightBg).Padding(6).Column(inner =>
            {
                if (sparePartsSubtotal > 0)
                {
                    inner.Item().Row(r =>
                    {
                        r.RelativeItem().Text("Spare Parts Subtotal:").FontSize(7.5f).FontColor(DarkGray);
                        r.RelativeItem().AlignRight().Text($"{sparePartsSubtotal:N2} AED").FontSize(7.5f).SemiBold().FontColor(NavyColor);
                    });
                }

                if (laborSubtotal > 0)
                {
                    inner.Item().Row(r =>
                    {
                        r.RelativeItem().Text(isInvoice ? "Services Subtotal:" : "Labor / Service Charges:").FontSize(7.5f).FontColor(DarkGray);
                        r.RelativeItem().AlignRight().Text($"{laborSubtotal:N2} AED").FontSize(7.5f).SemiBold().FontColor(NavyColor);
                    });
                }

                // Subtotal
                inner.Item().Row(r =>
                {
                    r.RelativeItem().Text("Gross Subtotal:").FontSize(8f).FontColor(DarkGray);
                    r.RelativeItem().AlignRight().Text($"{subtotal:N2} AED").FontSize(8f).Bold().FontColor(NavyColor);
                });

                // Discount (if any)
                if (discount > 0)
                {
                    inner.Item().Row(r =>
                    {
                        r.RelativeItem().Text("Commercial Discount:").FontSize(8f).FontColor(DarkGray);
                        r.RelativeItem().AlignRight().Text($"-{discount:N2} AED").FontSize(8f).SemiBold().FontColor("#DC2626");
                    });

                    inner.Item().Row(r =>
                    {
                        r.RelativeItem().Text("Taxable Subtotal:").FontSize(8f).FontColor(DarkGray);
                        r.RelativeItem().AlignRight().Text($"{taxableSubtotal:N2} AED").FontSize(8f).SemiBold().FontColor(NavyColor);
                    });
                }

                // VAT (5% or Exempt)
                if (isVatApplied && vatAmount > 0)
                {
                    inner.Item().Row(r =>
                    {
                        r.RelativeItem().Row(vRow =>
                        {
                            vRow.AutoItem().Text($"UAE VAT ({vatRate:0.##}%):").FontSize(8f).FontColor(DarkGray);
                            vRow.AutoItem().PaddingLeft(3).Background("#D1FAE5").PaddingHorizontal(3).PaddingVertical(1)
                                .Text("5% APPLIED").FontSize(5.5f).ExtraBold().FontColor("#065F46");
                        });
                        r.RelativeItem().AlignRight().Text($"+{vatAmount:N2} AED").FontSize(8f).SemiBold().FontColor(NavyColor);
                    });
                }
                else
                {
                    inner.Item().Row(r =>
                    {
                        r.RelativeItem().Text("UAE VAT:").FontSize(7.5f).FontColor(MutedGray);
                        r.RelativeItem().AlignRight().Text("0.00 AED (Zero / Exempt)").FontSize(7.5f).FontColor(MutedGray);
                    });
                }

                // Grand Total Banner
                inner.Item().PaddingTop(3).Background(NavyColor).Padding(5).Row(r =>
                {
                    var label = isInvoice ? "TOTAL AMOUNT PAYABLE:" : "GRAND TOTAL:";
                    r.RelativeItem().Text(label).FontSize(8.5f).Bold().FontColor(Colors.White);
                    r.RelativeItem().AlignRight().Text($"{grandTotal:N2} AED").FontSize(9.5f).Bold().FontColor(AccentGold);
                });

                // Invoice Paid & Outstanding (if applicable)
                if (isInvoice)
                {
                    inner.Item().PaddingTop(3).Row(r =>
                    {
                        r.RelativeItem().Text("Amount Settled (Paid):").FontSize(7.5f).SemiBold().FontColor(DarkGray);
                        r.RelativeItem().AlignRight().Text($"{paidAmount:N2} AED").FontSize(7.5f).SemiBold().FontColor("#059669");
                    });

                    inner.Item().Row(r =>
                    {
                        r.RelativeItem().Text("Outstanding Balance Due:").FontSize(8f).Bold().FontColor(NavyColor);
                        r.RelativeItem().AlignRight().Text($"{balanceDue:N2} AED").FontSize(8.5f).Bold().FontColor(balanceDue > 0 ? "#DC2626" : NavyColor);
                    });
                }
            });
        });
    }

    public static void ComposePaymentRemittance(IContainer container, string bankName, string accountName, string iban, string swiftCode)
    {
        if (string.IsNullOrWhiteSpace(iban)) return;

        container.PaddingTop(5).Background(NavyColor).Border(1).BorderColor("#1E293B").Padding(6).Column(c =>
        {
            c.Item().Row(r =>
            {
                r.RelativeItem().Text("BANK PAYMENT REMITTANCE DETAILS (UAE)").FontSize(7f).Bold().FontColor(AccentGold);
                r.RelativeItem().AlignRight().Text("Official Corporate Settlement Account").FontSize(6.5f).FontColor("#94A3B8");
            });

            c.Item().PaddingVertical(2).LineHorizontal(0.5f).LineColor("#1E293B");

            c.Item().Row(row =>
            {
                row.RelativeItem().Column(col =>
                {
                    if (!string.IsNullOrWhiteSpace(accountName))
                    {
                        col.Item().Text("Beneficiary Account Name:").FontSize(6.5f).FontColor("#94A3B8");
                        col.Item().Text(accountName).FontSize(7.5f).Bold().FontColor(Colors.White);
                    }
                    if (!string.IsNullOrWhiteSpace(bankName))
                    {
                        col.Item().PaddingTop(1).Text("Bank Institution:").FontSize(6.5f).FontColor("#94A3B8");
                        col.Item().Text(bankName).FontSize(7.5f).FontColor("#E2E8F0");
                    }
                });

                row.RelativeItem().Column(col =>
                {
                    col.Item().Text("IBAN (AED):").FontSize(6.5f).FontColor("#94A3B8");
                    col.Item().Text(iban).FontSize(8f).Bold().FontColor(AccentGold);
                    if (!string.IsNullOrWhiteSpace(swiftCode))
                    {
                        col.Item().PaddingTop(1).Text("SWIFT / BIC Code:").FontSize(6.5f).FontColor("#94A3B8");
                        col.Item().Text(swiftCode).FontSize(7.5f).FontColor("#E2E8F0");
                    }
                });
            });
        });
    }

    public static void ComposePaidReceiptBanner(IContainer container, string? paymentMethod, DateTime? paymentDate, string? paymentRef, decimal amountPaid, bool isFullyPaid = true)
    {
        if (amountPaid <= 0) return;

        container.PaddingTop(4).Background("#ECFDF5").Border(1).BorderColor("#A7F3D0").Padding(6).Row(row =>
        {
            row.RelativeItem().Column(col =>
            {
                var statusText = isFullyPaid ? "OFFICIAL PAYMENT SETTLEMENT RECEIPT" : "OFFICIAL PAYMENT SETTLEMENT RECEIPT";
                var badgeLabel = isFullyPaid ? "PAID" : "PARTIAL";
                col.Item().Row(stRow =>
                {
                    stRow.AutoItem().Text(statusText).FontSize(7f).Bold().FontColor("#065F46");
                    stRow.AutoItem().PaddingLeft(4).Background("#D1FAE5").PaddingHorizontal(3).PaddingVertical(1)
                        .Text(badgeLabel).FontSize(5.5f).ExtraBold().FontColor("#065F46");
                });
                col.Item().PaddingTop(1).Text($"Settled Amount: {amountPaid:N2} AED  |  Payment Method: {paymentMethod ?? "Immediate Settlement"}").FontSize(7.5f).FontColor("#047857");
            });

            if (paymentDate.HasValue || !string.IsNullOrWhiteSpace(paymentRef))
            {
                row.RelativeItem().AlignRight().Column(col =>
                {
                    if (paymentDate.HasValue)
                    {
                        col.Item().Text($"Settlement Date: {paymentDate.Value:dd MMM yyyy}").FontSize(7f).FontColor("#047857");
                    }
                    if (!string.IsNullOrWhiteSpace(paymentRef))
                    {
                        col.Item().Text($"Ref / Auth Code: {paymentRef}").FontSize(7f).FontColor("#065F46");
                    }
                });
            }
        });
    }

    public static void ComposeSignatureArea(
        IContainer container, 
        string preparedName, 
        string preparedRole, 
        string reviewedName, 
        string reviewedRole, 
        string approvedName, 
        string approvedRole,
        bool isInvoice = false)
    {
        container.PaddingTop(8).Column(col =>
        {
            col.Item().Row(row =>
            {
                row.RelativeItem().Border(1).BorderColor(BorderColor).Background(LightBg).Padding(5).Column(c =>
                {
                    var pName = !string.IsNullOrWhiteSpace(preparedName) ? preparedName : (isInvoice ? "Accounts & Billing" : "Assigned Specialist");
                    var pRole = !string.IsNullOrWhiteSpace(preparedRole) ? preparedRole : (isInvoice ? "Billing Specialist" : "Technical Operations");
                    c.Item().AlignCenter().Text($"Prepared By: {pName}").FontSize(7f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(14).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().AlignCenter().Text(pRole).FontSize(6.5f).FontColor(MutedGray);
                });

                row.RelativeItem(0.12f); // Spacer

                row.RelativeItem().Border(1).BorderColor(BorderColor).Background(LightBg).Padding(5).Column(c =>
                {
                    var rName = !string.IsNullOrWhiteSpace(reviewedName) ? reviewedName : (isInvoice ? "Finance Controller" : "Lead Operations Engineer");
                    var rRole = !string.IsNullOrWhiteSpace(reviewedRole) ? reviewedRole : (isInvoice ? "Finance Controller" : "Operations Review");
                    c.Item().AlignCenter().Text($"Reviewed By: {rName}").FontSize(7f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(14).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().AlignCenter().Text(rRole).FontSize(6.5f).FontColor(MutedGray);
                });

                row.RelativeItem(0.12f); // Spacer

                row.RelativeItem().Border(1).BorderColor(BorderColor).Background(LightBg).Padding(5).Column(c =>
                {
                    var aName = !string.IsNullOrWhiteSpace(approvedName) ? approvedName : "Authorized Signatory";
                    var aRole = !string.IsNullOrWhiteSpace(approvedRole) ? approvedRole : "Director of Technical Operations";
                    c.Item().AlignCenter().Text($"Approved By: {aName}").FontSize(7f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(14).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().AlignCenter().Text(aRole).FontSize(6.5f).FontColor(MutedGray);
                });

                row.RelativeItem(0.12f); // Spacer

                row.RelativeItem().Border(1).BorderColor(BorderColor).Background(LightBg).Padding(5).Column(c =>
                {
                    var title = isInvoice ? "Customer Acceptance" : "Client Acceptance & Stamp";
                    var sub = isInvoice ? "Authorized Representative" : "Authorized Signature & Date";
                    c.Item().AlignCenter().Text(title).FontSize(7f).Bold().FontColor(NavyColor);
                    c.Item().PaddingTop(14).LineHorizontal(0.5f).LineColor(BorderColor);
                    c.Item().AlignCenter().Text(sub).FontSize(6.5f).FontColor(MutedGray);
                });
            });
        });
    }

    public static void ComposeFooter(IContainer container, string companyName, string companyAddress)
    {
        container.AlignMiddle().Row(row =>
        {
            var footerText = $"{companyName}  |  Official Commercial Document  |  {companyAddress}";
            row.RelativeItem().Text(footerText)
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
