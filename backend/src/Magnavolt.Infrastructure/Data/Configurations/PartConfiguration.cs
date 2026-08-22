using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class PartConfiguration : IEntityTypeConfiguration<Part>
{
    public void Configure(EntityTypeBuilder<Part> builder)
    {
        builder.ToTable("parts");

        builder.HasKey(p => p.Id);
        builder.Property(p => p.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(p => p.PartNumber).HasColumnName("part_number").HasMaxLength(50).IsRequired();
        builder.HasIndex(p => p.PartNumber).IsUnique();

        builder.Property(p => p.PartName).HasColumnName("part_name").HasMaxLength(150).IsRequired();
        builder.Property(p => p.Category).HasColumnName("category").HasMaxLength(50).IsRequired();
        builder.Property(p => p.Description).HasColumnName("description").HasColumnType("text").IsRequired(false);
        builder.Property(p => p.StockQuantity).HasColumnName("stock_quantity").HasDefaultValue(0).IsRequired();
        builder.Property(p => p.MinimumStockQuantity).HasColumnName("minimum_stock_quantity").HasDefaultValue(5).IsRequired();
        builder.Property(p => p.DefaultSellingPrice).HasColumnName("default_selling_price").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(p => p.StockStatus).HasColumnName("stock_status").HasMaxLength(20).HasConversion<string>().HasDefaultValue(Magnavolt.Core.Enums.PartStockStatus.InStock).IsRequired();
        builder.Property(p => p.IsActive).HasColumnName("is_active").HasDefaultValue(true).IsRequired();
        builder.Property(p => p.CreatedAt).HasColumnName("created_at").HasColumnType("datetime(6)").HasDefaultValueSql("CURRENT_TIMESTAMP(6)").IsRequired();
        builder.Property(p => p.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime(6)").HasDefaultValueSql("CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)").IsRequired();
    }
}
