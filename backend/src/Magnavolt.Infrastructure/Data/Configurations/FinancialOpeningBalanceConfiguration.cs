using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class FinancialOpeningBalanceConfiguration : IEntityTypeConfiguration<FinancialOpeningBalance>
{
    public void Configure(EntityTypeBuilder<FinancialOpeningBalance> builder)
    {
        builder.ToTable("financial_opening_balances");

        builder.HasKey(o => o.Id);
        builder.Property(o => o.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(o => o.CustomerId).HasColumnName("customer_id").IsRequired(false);
        builder.HasIndex(o => o.CustomerId);

        builder.Property(o => o.CompanyId).HasColumnName("company_id").IsRequired(false);
        builder.HasIndex(o => o.CompanyId);

        builder.Property(o => o.EffectiveDate).HasColumnName("effective_date").HasColumnType("datetime").IsRequired();
        builder.Property(o => o.BalanceType).HasColumnName("balance_type").HasMaxLength(20).HasConversion<string>().IsRequired();
        builder.Property(o => o.Amount).HasColumnName("amount").HasPrecision(12, 2).IsRequired();
        builder.Property(o => o.CurrencyCode).HasColumnName("currency_code").HasMaxLength(3).HasDefaultValue("AED").IsRequired();
        builder.Property(o => o.Description).HasColumnName("description").HasMaxLength(250).IsRequired();
        builder.Property(o => o.Reference).HasColumnName("reference").HasMaxLength(100).IsRequired(false);
        builder.Property(o => o.Notes).HasColumnName("notes").HasMaxLength(1000).IsRequired(false);

        builder.Property(o => o.CreatedByUserId).HasColumnName("created_by_user_id").IsRequired(false);
        builder.Property(o => o.CreatedByName).HasColumnName("created_by_name").HasMaxLength(100).IsRequired(false);
        builder.Property(o => o.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(o => o.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(o => o.Customer)
            .WithMany(c => c.OpeningBalances)
            .HasForeignKey(o => o.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(o => o.Company)
            .WithMany(c => c.OpeningBalances)
            .HasForeignKey(o => o.CompanyId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
