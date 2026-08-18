using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class InvoiceItemConfiguration : IEntityTypeConfiguration<InvoiceItem>
{
    public void Configure(EntityTypeBuilder<InvoiceItem> builder)
    {
        builder.ToTable("invoice_items");

        builder.HasKey(ii => ii.Id);
        builder.Property(ii => ii.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(ii => ii.InvoiceId).HasColumnName("invoice_id").IsRequired();
        builder.Property(ii => ii.PartId).HasColumnName("part_id").IsRequired(false);
        builder.Property(ii => ii.ItemDescription).HasColumnName("item_description").HasMaxLength(255).IsRequired();
        builder.Property(ii => ii.Quantity).HasColumnName("quantity").HasDefaultValue(1).IsRequired();
        builder.Property(ii => ii.UnitPrice).HasColumnName("unit_price").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(ii => ii.TotalPrice).HasColumnName("total_price").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();

        builder.HasOne(ii => ii.Invoice)
            .WithMany(i => i.Items)
            .HasForeignKey(ii => ii.InvoiceId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(ii => ii.Part)
            .WithMany(p => p.InvoiceItems)
            .HasForeignKey(ii => ii.PartId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
