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
        builder.Property(p => p.PriceAed).HasColumnName("price_aed").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(p => p.StockStatus).HasColumnName("stock_status").HasMaxLength(20).HasConversion<string>().HasDefaultValue(Magnavolt.Core.Enums.PartStockStatus.InStock).IsRequired();
        builder.Property(p => p.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
    }
}
