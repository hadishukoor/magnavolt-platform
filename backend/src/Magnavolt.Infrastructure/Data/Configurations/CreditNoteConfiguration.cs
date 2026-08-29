using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class CreditNoteConfiguration : IEntityTypeConfiguration<CreditNote>
{
    public void Configure(EntityTypeBuilder<CreditNote> builder)
    {
        builder.ToTable("credit_notes");

        builder.HasKey(c => c.Id);
        builder.Property(c => c.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(c => c.CreditNoteNumber).HasColumnName("credit_note_number").HasMaxLength(25).IsRequired();
        builder.HasIndex(c => c.CreditNoteNumber).IsUnique();

        builder.Property(c => c.CustomerId).HasColumnName("customer_id").IsRequired(false);
        builder.HasIndex(c => c.CustomerId);

        builder.Property(c => c.CompanyId).HasColumnName("company_id").IsRequired(false);
        builder.HasIndex(c => c.CompanyId);

        builder.Property(c => c.InvoiceId).HasColumnName("invoice_id").IsRequired(false);
        builder.HasIndex(c => c.InvoiceId);

        builder.Property(c => c.CreditNoteDate).HasColumnName("credit_note_date").HasColumnType("datetime").IsRequired();
        builder.Property(c => c.Status).HasColumnName("status").HasMaxLength(20).HasConversion<string>().IsRequired();
        builder.Property(c => c.Reason).HasColumnName("reason").HasMaxLength(500).IsRequired();
        builder.Property(c => c.CurrencyCode).HasColumnName("currency_code").HasMaxLength(3).HasDefaultValue("AED").IsRequired();
        builder.Property(c => c.Subtotal).HasColumnName("subtotal").HasPrecision(12, 2).IsRequired();
        builder.Property(c => c.IsVatApplied).HasColumnName("is_vat_applied").HasDefaultValue(false).IsRequired();
        builder.Property(c => c.VatRate).HasColumnName("vat_rate").HasPrecision(5, 2).HasDefaultValue(5.00m).IsRequired();
        builder.Property(c => c.VatAmount).HasColumnName("vat_amount").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(c => c.TotalAmount).HasColumnName("total_amount").HasPrecision(12, 2).IsRequired();
        builder.Property(c => c.AllocatedAmount).HasColumnName("allocated_amount").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(c => c.RemainingBalance).HasColumnName("remaining_balance").HasPrecision(12, 2).IsRequired();

        builder.Property(c => c.CustomerNameSnapshot).HasColumnName("customer_name_snapshot").HasMaxLength(200).IsRequired(false);
        builder.Property(c => c.CompanyNameSnapshot).HasColumnName("company_name_snapshot").HasMaxLength(200).IsRequired(false);
        builder.Property(c => c.CustomerTrnSnapshot).HasColumnName("customer_trn_snapshot").HasMaxLength(50).IsRequired(false);
        builder.Property(c => c.Notes).HasColumnName("notes").HasMaxLength(1000).IsRequired(false);

        builder.Property(c => c.CreatedByUserId).HasColumnName("created_by_user_id").IsRequired(false);
        builder.Property(c => c.CreatedByName).HasColumnName("created_by_name").HasMaxLength(100).IsRequired(false);
        builder.Property(c => c.ApprovedByUserId).HasColumnName("approved_by_user_id").IsRequired(false);
        builder.Property(c => c.ApprovedByName).HasColumnName("approved_by_name").HasMaxLength(100).IsRequired(false);
        builder.Property(c => c.ApprovedAt).HasColumnName("approved_at").HasColumnType("datetime").IsRequired(false);

        builder.Property(c => c.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(c => c.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(c => c.Customer)
            .WithMany(cu => cu.CreditNotes)
            .HasForeignKey(c => c.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(c => c.Company)
            .WithMany(co => co.CreditNotes)
            .HasForeignKey(c => c.CompanyId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(c => c.Invoice)
            .WithMany(i => i.CreditNotes)
            .HasForeignKey(c => c.InvoiceId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
