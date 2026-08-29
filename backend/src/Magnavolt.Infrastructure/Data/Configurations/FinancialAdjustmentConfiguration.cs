using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class FinancialAdjustmentConfiguration : IEntityTypeConfiguration<FinancialAdjustment>
{
    public void Configure(EntityTypeBuilder<FinancialAdjustment> builder)
    {
        builder.ToTable("financial_adjustments");

        builder.HasKey(a => a.Id);
        builder.Property(a => a.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(a => a.ReferenceNumber).HasColumnName("reference_number").HasMaxLength(25).IsRequired();
        builder.HasIndex(a => a.ReferenceNumber).IsUnique();

        builder.Property(a => a.CustomerId).HasColumnName("customer_id").IsRequired(false);
        builder.HasIndex(a => a.CustomerId);

        builder.Property(a => a.CompanyId).HasColumnName("company_id").IsRequired(false);
        builder.HasIndex(a => a.CompanyId);

        builder.Property(a => a.AdjustmentType).HasColumnName("adjustment_type").HasMaxLength(20).HasConversion<string>().IsRequired();
        builder.Property(a => a.Amount).HasColumnName("amount").HasPrecision(12, 2).IsRequired();
        builder.Property(a => a.EffectiveDate).HasColumnName("effective_date").HasColumnType("datetime").IsRequired();
        builder.Property(a => a.Reason).HasColumnName("reason").HasMaxLength(500).IsRequired();
        builder.Property(a => a.Description).HasColumnName("description").HasMaxLength(500).IsRequired();

        builder.Property(a => a.CreatedByUserId).HasColumnName("created_by_user_id").IsRequired(false);
        builder.Property(a => a.CreatedByName).HasColumnName("created_by_name").HasMaxLength(100).IsRequired(false);
        builder.Property(a => a.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(a => a.Customer)
            .WithMany(c => c.Adjustments)
            .HasForeignKey(a => a.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(a => a.Company)
            .WithMany(c => c.Adjustments)
            .HasForeignKey(a => a.CompanyId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
