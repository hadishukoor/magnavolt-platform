using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class PaymentAllocationConfiguration : IEntityTypeConfiguration<PaymentAllocation>
{
    public void Configure(EntityTypeBuilder<PaymentAllocation> builder)
    {
        builder.ToTable("payment_allocations");

        builder.HasKey(a => a.Id);
        builder.Property(a => a.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(a => a.CustomerAdvancePaymentId).HasColumnName("customer_advance_payment_id").IsRequired(false);
        builder.HasIndex(a => a.CustomerAdvancePaymentId);

        builder.Property(a => a.InvoicePaymentId).HasColumnName("invoice_payment_id").IsRequired(false);
        builder.HasIndex(a => a.InvoicePaymentId);

        builder.Property(a => a.CreditNoteId).HasColumnName("credit_note_id").IsRequired(false);
        builder.HasIndex(a => a.CreditNoteId);

        builder.Property(a => a.InvoiceId).HasColumnName("invoice_id").IsRequired();
        builder.HasIndex(a => a.InvoiceId);

        builder.Property(a => a.AllocatedAmount).HasColumnName("allocated_amount").HasPrecision(12, 2).IsRequired();
        builder.Property(a => a.AllocatedAt).HasColumnName("allocated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(a => a.AllocatedByUserId).HasColumnName("allocated_by_user_id").IsRequired(false);
        builder.Property(a => a.AllocatedByName).HasColumnName("allocated_by_name").HasMaxLength(100).IsRequired(false);
        builder.Property(a => a.Notes).HasColumnName("notes").HasMaxLength(500).IsRequired(false);
        builder.Property(a => a.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(a => a.CustomerAdvancePayment)
            .WithMany(p => p.Allocations)
            .HasForeignKey(a => a.CustomerAdvancePaymentId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(a => a.CreditNote)
            .WithMany(c => c.Allocations)
            .HasForeignKey(a => a.CreditNoteId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(a => a.Invoice)
            .WithMany(i => i.Allocations)
            .HasForeignKey(a => a.InvoiceId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
