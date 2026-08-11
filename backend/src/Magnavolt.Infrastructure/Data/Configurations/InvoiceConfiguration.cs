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

        builder.Property(i => i.QuotationId).HasColumnName("quotation_id").IsRequired();
        builder.Property(i => i.Status).HasColumnName("status").HasMaxLength(20).HasConversion<string>().HasDefaultValue(Magnavolt.Core.Enums.InvoiceStatus.Issued).IsRequired();
        builder.Property(i => i.PaymentTerms).HasColumnName("payment_terms").HasMaxLength(50).HasDefaultValue("Net 30 Days").IsRequired();
        builder.Property(i => i.CurrencyCode).HasColumnName("currency_code").HasMaxLength(3).HasDefaultValue("AED").IsRequired();
        builder.Property(i => i.Subtotal).HasColumnName("subtotal").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.GrandTotal).HasColumnName("grand_total").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.AmountPaid).HasColumnName("amount_paid").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.BalanceDue).HasColumnName("balance_due").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.IssuedAt).HasColumnName("issued_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(i => i.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(i => i.Quotation)
            .WithMany(q => q.Invoices)
            .HasForeignKey(i => i.QuotationId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
