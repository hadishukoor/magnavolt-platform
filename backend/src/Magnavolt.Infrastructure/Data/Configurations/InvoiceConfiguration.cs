using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class InvoiceConfiguration : IEntityTypeConfiguration<Invoice>
{
    public void Configure(EntityTypeBuilder<Invoice> builder)
    {
        builder.ToTable("invoices");

        builder.HasKey(i => i.Id);
        builder.Property(i => i.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(i => i.InvoiceNumber).HasColumnName("invoice_number").HasMaxLength(20).IsRequired();
        builder.HasIndex(i => i.InvoiceNumber).IsUnique();

        builder.Property(i => i.QuotationId).HasColumnName("quotation_id").IsRequired(false);
        builder.HasIndex(i => i.QuotationId);
        builder.Property(i => i.ServiceRequestId).HasColumnName("service_request_id").IsRequired(false);
        builder.HasIndex(i => i.ServiceRequestId).IsUnique();
        builder.Property(i => i.InvoiceType).HasColumnName("invoice_type").HasMaxLength(20).HasConversion<string>().HasDefaultValue(Magnavolt.Core.Enums.InvoiceType.Standard).IsRequired();
        builder.Property(i => i.Status).HasColumnName("status").HasMaxLength(20).HasConversion<string>().HasDefaultValue(Magnavolt.Core.Enums.InvoiceStatus.Draft).IsRequired();
        builder.HasIndex(i => i.Status);
        builder.Property(i => i.PaymentTerms).HasColumnName("payment_terms").HasMaxLength(50).HasDefaultValue("Net 30 Days").IsRequired();
        builder.Property(i => i.CurrencyCode).HasColumnName("currency_code").HasMaxLength(3).HasDefaultValue("AED").IsRequired();
        builder.Property(i => i.Subtotal).HasColumnName("subtotal").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.DiscountAmount).HasColumnName("discount_amount").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.TaxableSubtotal).HasColumnName("taxable_subtotal").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.IsVatApplied).HasColumnName("is_vat_applied").HasDefaultValue(false).IsRequired();
        builder.Property(i => i.VatRate).HasColumnName("vat_rate").HasPrecision(5, 2).HasDefaultValue(5.00m).IsRequired();
        builder.Property(i => i.VatAmount).HasColumnName("vat_amount").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.GrandTotal).HasColumnName("grand_total").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.AmountPaid).HasColumnName("amount_paid").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.BalanceDue).HasColumnName("balance_due").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.IssuedAt).HasColumnName("issued_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(i => i.FinalizedAt).HasColumnName("finalized_at").HasColumnType("datetime").IsRequired(false);
        builder.Property(i => i.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();

        builder.Property(i => i.CustomerId).HasColumnName("customer_id").IsRequired(false);
        builder.HasIndex(i => i.CustomerId);
        builder.Property(i => i.CompanyId).HasColumnName("company_id").IsRequired(false);
        builder.HasIndex(i => i.CompanyId);

        builder.HasOne(i => i.Quotation)
            .WithMany(q => q.Invoices)
            .HasForeignKey(i => i.QuotationId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(i => i.ServiceRequest)
            .WithMany(sr => sr.Invoices)
            .HasForeignKey(i => i.ServiceRequestId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(i => i.Customer)
            .WithMany(c => c.Invoices)
            .HasForeignKey(i => i.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(i => i.Company)
            .WithMany(c => c.Invoices)
            .HasForeignKey(i => i.CompanyId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
