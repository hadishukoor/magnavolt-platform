using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class SparePartsOrderConfiguration : IEntityTypeConfiguration<SparePartsOrder>
{
    public void Configure(EntityTypeBuilder<SparePartsOrder> builder)
    {
        builder.ToTable("spare_parts_orders");

        builder.HasKey(o => o.Id);
        builder.Property(o => o.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(o => o.OrderReference).HasColumnName("order_reference").HasMaxLength(50).IsRequired();
        builder.HasIndex(o => o.OrderReference).IsUnique();

        builder.Property(o => o.CustomerId).HasColumnName("customer_id").IsRequired(false);
        builder.Property(o => o.CompanyId).HasColumnName("company_id").IsRequired(false);
        builder.Property(o => o.CustomerName).HasColumnName("customer_name").HasMaxLength(150).IsRequired();
        builder.Property(o => o.CustomerEmail).HasColumnName("customer_email").HasMaxLength(150).IsRequired();
        builder.Property(o => o.CustomerPhone).HasColumnName("customer_phone").HasMaxLength(50).IsRequired();
        builder.Property(o => o.CompanyName).HasColumnName("company_name").HasMaxLength(150).IsRequired(false);

        builder.Property(o => o.DeliveryAddress).HasColumnName("delivery_address").HasMaxLength(500).IsRequired();
        builder.Property(o => o.City).HasColumnName("city").HasMaxLength(100).HasDefaultValue("Dubai").IsRequired();
        builder.Property(o => o.DeliveryArea).HasColumnName("delivery_area").HasMaxLength(100).IsRequired(false);
        builder.Property(o => o.DeliveryNotes).HasColumnName("delivery_notes").HasColumnType("text").IsRequired(false);

        builder.Property(o => o.Status).HasColumnName("status").HasConversion<int>().HasDefaultValue(Magnavolt.Core.Enums.SparePartsOrderStatus.New).IsRequired();
        builder.Property(o => o.PaymentStatus).HasColumnName("payment_status").HasConversion<int>().HasDefaultValue(Magnavolt.Core.Enums.SparePartsPaymentStatus.Pending).IsRequired();

        builder.Property(o => o.Subtotal).HasColumnName("subtotal").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(o => o.DiscountAmount).HasColumnName("discount_amount").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(o => o.TotalAmount).HasColumnName("total_amount").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(o => o.AmountReceived).HasColumnName("amount_received").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(o => o.BalanceDue).HasColumnName("balance_due").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();

        builder.Property(o => o.Source).HasColumnName("source").HasMaxLength(50).HasDefaultValue("Public Website").IsRequired();
        builder.Property(o => o.AdminNotes).HasColumnName("admin_notes").HasColumnType("text").IsRequired(false);

        builder.Property(o => o.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(o => o.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(o => o.Customer)
            .WithMany()
            .HasForeignKey(o => o.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(o => o.Company)
            .WithMany()
            .HasForeignKey(o => o.CompanyId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
