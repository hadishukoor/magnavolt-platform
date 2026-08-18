using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class SparePartsOrderPaymentConfiguration : IEntityTypeConfiguration<SparePartsOrderPayment>
{
    public void Configure(EntityTypeBuilder<SparePartsOrderPayment> builder)
    {
        builder.ToTable("spare_parts_order_payments");

        builder.HasKey(p => p.Id);
        builder.Property(p => p.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(p => p.SparePartsOrderId).HasColumnName("spare_parts_order_id").IsRequired();
        builder.Property(p => p.Amount).HasColumnName("amount").HasPrecision(12, 2).IsRequired();
        builder.Property(p => p.PaymentDate).HasColumnName("payment_date").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(p => p.PaymentMethod).HasColumnName("payment_method").HasMaxLength(50).HasDefaultValue("Bank Transfer").IsRequired();
        builder.Property(p => p.PaymentReference).HasColumnName("payment_reference").HasMaxLength(100).IsRequired(false);
        builder.Property(p => p.Notes).HasColumnName("notes").HasColumnType("text").IsRequired(false);
        builder.Property(p => p.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(p => p.Order)
            .WithMany(o => o.Payments)
            .HasForeignKey(p => p.SparePartsOrderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
