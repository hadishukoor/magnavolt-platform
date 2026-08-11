using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class InvoicePaymentConfiguration : IEntityTypeConfiguration<InvoicePayment>
{
    public void Configure(EntityTypeBuilder<InvoicePayment> builder)
    {
        builder.ToTable("invoice_payments");

        builder.HasKey(ip => ip.Id);
        builder.Property(ip => ip.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(ip => ip.InvoiceId).HasColumnName("invoice_id").IsRequired();
        builder.Property(ip => ip.Amount).HasColumnName("amount").HasPrecision(12, 2).IsRequired();
        builder.Property(ip => ip.PaymentDate).HasColumnName("payment_date").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(ip => ip.PaymentMethod).HasColumnName("payment_method").HasMaxLength(50).HasDefaultValue("Bank Transfer").IsRequired();
        builder.Property(ip => ip.PaymentReference).HasColumnName("payment_reference").HasMaxLength(100).IsRequired(false);
        builder.Property(ip => ip.Notes).HasColumnName("notes").IsRequired(false);
        builder.Property(ip => ip.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(ip => ip.Invoice)
            .WithMany(i => i.Payments)
            .HasForeignKey(ip => ip.InvoiceId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
