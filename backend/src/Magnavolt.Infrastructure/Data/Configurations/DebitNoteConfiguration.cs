using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class DebitNoteConfiguration : IEntityTypeConfiguration<DebitNote>
{
    public void Configure(EntityTypeBuilder<DebitNote> builder)
    {
        builder.ToTable("debit_notes");

        builder.HasKey(d => d.Id);
        builder.Property(d => d.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(d => d.DebitNoteNumber).HasColumnName("debit_note_number").HasMaxLength(25).IsRequired();
        builder.HasIndex(d => d.DebitNoteNumber).IsUnique();

        builder.Property(d => d.CustomerId).HasColumnName("customer_id").IsRequired(false);
        builder.HasIndex(d => d.CustomerId);

        builder.Property(d => d.CompanyId).HasColumnName("company_id").IsRequired(false);
        builder.HasIndex(d => d.CompanyId);

        builder.Property(d => d.InvoiceId).HasColumnName("invoice_id").IsRequired(false);
        builder.HasIndex(d => d.InvoiceId);

        builder.Property(d => d.DebitNoteDate).HasColumnName("debit_note_date").HasColumnType("datetime").IsRequired();
        builder.Property(d => d.DueDate).HasColumnName("due_date").HasColumnType("datetime").IsRequired();
        builder.Property(d => d.Status).HasColumnName("status").HasMaxLength(20).HasConversion<string>().IsRequired();
        builder.Property(d => d.Reason).HasColumnName("reason").HasMaxLength(500).IsRequired();
        builder.Property(d => d.CurrencyCode).HasColumnName("currency_code").HasMaxLength(3).HasDefaultValue("AED").IsRequired();
        builder.Property(d => d.Subtotal).HasColumnName("subtotal").HasPrecision(12, 2).IsRequired();
        builder.Property(d => d.IsVatApplied).HasColumnName("is_vat_applied").HasDefaultValue(false).IsRequired();
        builder.Property(d => d.VatRate).HasColumnName("vat_rate").HasPrecision(5, 2).HasDefaultValue(5.00m).IsRequired();
        builder.Property(d => d.VatAmount).HasColumnName("vat_amount").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(d => d.TotalAmount).HasColumnName("total_amount").HasPrecision(12, 2).IsRequired();
        builder.Property(d => d.AmountPaid).HasColumnName("amount_paid").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(d => d.BalanceDue).HasColumnName("balance_due").HasPrecision(12, 2).IsRequired();

        builder.Property(d => d.CustomerNameSnapshot).HasColumnName("customer_name_snapshot").HasMaxLength(200).IsRequired(false);
        builder.Property(d => d.CompanyNameSnapshot).HasColumnName("company_name_snapshot").HasMaxLength(200).IsRequired(false);
        builder.Property(d => d.CustomerTrnSnapshot).HasColumnName("customer_trn_snapshot").HasMaxLength(50).IsRequired(false);
        builder.Property(d => d.Notes).HasColumnName("notes").HasMaxLength(1000).IsRequired(false);

        builder.Property(d => d.CreatedByUserId).HasColumnName("created_by_user_id").IsRequired(false);
        builder.Property(d => d.CreatedByName).HasColumnName("created_by_name").HasMaxLength(100).IsRequired(false);

        builder.Property(d => d.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(d => d.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(d => d.Customer)
            .WithMany(cu => cu.DebitNotes)
            .HasForeignKey(d => d.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(d => d.Company)
            .WithMany(co => co.DebitNotes)
            .HasForeignKey(d => d.CompanyId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(d => d.Invoice)
            .WithMany(i => i.DebitNotes)
            .HasForeignKey(d => d.InvoiceId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
