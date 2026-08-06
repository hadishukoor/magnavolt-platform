using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class QuotationItemConfiguration : IEntityTypeConfiguration<QuotationItem>
{
    public void Configure(EntityTypeBuilder<QuotationItem> builder)
    {
        builder.ToTable("quotation_items");

        builder.HasKey(qi => qi.Id);
        builder.Property(qi => qi.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(qi => qi.QuotationId).HasColumnName("quotation_id").IsRequired();
        builder.Property(qi => qi.PartId).HasColumnName("part_id").IsRequired(false);
        builder.Property(qi => qi.ItemDescription).HasColumnName("item_description").HasMaxLength(255).IsRequired();
        builder.Property(qi => qi.Quantity).HasColumnName("quantity").HasDefaultValue(1).IsRequired();
        builder.Property(qi => qi.UnitPrice).HasColumnName("unit_price").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(qi => qi.TotalPrice).HasColumnName("total_price").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();

        builder.HasOne(qi => qi.Quotation)
            .WithMany(q => q.Items)
            .HasForeignKey(qi => qi.QuotationId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(qi => qi.Part)
            .WithMany(p => p.QuotationItems)
            .HasForeignKey(qi => qi.PartId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
