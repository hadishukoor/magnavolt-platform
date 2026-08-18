using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class CompanyConfiguration : IEntityTypeConfiguration<Company>
{
    public void Configure(EntityTypeBuilder<Company> builder)
    {
        builder.ToTable("companies");

        builder.HasKey(c => c.Id);
        builder.Property(c => c.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(c => c.CompanyName).HasColumnName("company_name").HasMaxLength(150).IsRequired();
        builder.Property(c => c.TradeLicenseNumber).HasColumnName("trade_license_number").HasMaxLength(50).IsRequired(false);
        builder.Property(c => c.TrnNumber).HasColumnName("trn_number").HasMaxLength(15).IsRequired(false);
        builder.Property(c => c.Address).HasColumnName("address").HasMaxLength(255).IsRequired(false);
        builder.Property(c => c.City).HasColumnName("city").HasMaxLength(50).HasDefaultValue("Dubai").IsRequired();
        builder.Property(c => c.DefaultVatRate).HasColumnName("default_vat_rate").HasPrecision(5, 2).HasDefaultValue(5.00m).IsRequired();
        builder.Property(c => c.IsVatEnabledDefault).HasColumnName("is_vat_enabled_default").HasDefaultValue(true).IsRequired();
        builder.Property(c => c.IsArchived).HasColumnName("is_archived").HasDefaultValue(false).IsRequired();
        builder.Property(c => c.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(c => c.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP").IsRequired();
    }
}
