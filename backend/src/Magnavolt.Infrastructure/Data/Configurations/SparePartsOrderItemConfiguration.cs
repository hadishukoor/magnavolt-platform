using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class SparePartsOrderItemConfiguration : IEntityTypeConfiguration<SparePartsOrderItem>
{
    public void Configure(EntityTypeBuilder<SparePartsOrderItem> builder)
    {
        builder.ToTable("spare_parts_order_items");

        builder.HasKey(i => i.Id);
        builder.Property(i => i.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(i => i.SparePartsOrderId).HasColumnName("spare_parts_order_id").IsRequired();
        builder.Property(i => i.PartId).HasColumnName("part_id").IsRequired();
        builder.Property(i => i.PartNumber).HasColumnName("part_number").HasMaxLength(50).IsRequired();
        builder.Property(i => i.PartName).HasColumnName("part_name").HasMaxLength(150).IsRequired();
        builder.Property(i => i.Quantity).HasColumnName("quantity").HasDefaultValue(1).IsRequired();
        builder.Property(i => i.UnitPrice).HasColumnName("unit_price").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.LineTotal).HasColumnName("line_total").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(i => i.TechnicalSpecifications).HasColumnName("technical_specifications").HasColumnType("text").IsRequired(false);

        builder.HasOne(i => i.Order)
            .WithMany(o => o.Items)
            .HasForeignKey(i => i.SparePartsOrderId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(i => i.Part)
            .WithMany()
            .HasForeignKey(i => i.PartId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
