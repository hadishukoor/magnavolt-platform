using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class QuotationConfiguration : IEntityTypeConfiguration<Quotation>
{
    public void Configure(EntityTypeBuilder<Quotation> builder)
    {
        builder.ToTable("quotations");

        builder.HasKey(q => q.Id);
        builder.Property(q => q.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(q => q.QuotationNumber).HasColumnName("quotation_number").HasMaxLength(20).IsRequired();
        builder.HasIndex(q => q.QuotationNumber).IsUnique();

        builder.Property(q => q.ServiceRequestId).HasColumnName("service_request_id").IsRequired();
        builder.HasIndex(q => q.ServiceRequestId);
        builder.Property(q => q.ParentQuotationId).HasColumnName("parent_quotation_id").IsRequired(false);
        builder.HasIndex(q => q.ParentQuotationId);
        builder.Property(q => q.Status).HasColumnName("status").HasMaxLength(20).HasConversion<string>().HasDefaultValue(Magnavolt.Core.Enums.QuotationStatus.Draft).IsRequired();
        builder.HasIndex(q => q.Status);
        builder.Property(q => q.CurrencyCode).HasColumnName("currency_code").HasMaxLength(3).HasDefaultValue("AED").IsRequired();
        builder.Property(q => q.Subtotal).HasColumnName("subtotal").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(q => q.DiscountAmount).HasColumnName("discount_amount").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(q => q.TaxableSubtotal).HasColumnName("taxable_subtotal").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(q => q.IsVatApplied).HasColumnName("is_vat_applied").HasDefaultValue(false).IsRequired();
        builder.Property(q => q.VatRate).HasColumnName("vat_rate").HasPrecision(5, 2).HasDefaultValue(5.00m).IsRequired();
        builder.Property(q => q.VatAmount).HasColumnName("vat_amount").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(q => q.GrandTotal).HasColumnName("grand_total").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(q => q.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(q => q.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(q => q.ServiceRequest)
            .WithMany(sr => sr.Quotations)
            .HasForeignKey(q => q.ServiceRequestId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(q => q.ParentQuotation)
            .WithMany(parent => parent.ChildRevisions)
            .HasForeignKey(q => q.ParentQuotationId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
