using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class CustomerAdvancePaymentConfiguration : IEntityTypeConfiguration<CustomerAdvancePayment>
{
    public void Configure(EntityTypeBuilder<CustomerAdvancePayment> builder)
    {
        builder.ToTable("customer_advance_payments");

        builder.HasKey(a => a.Id);
        builder.Property(a => a.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(a => a.ReceiptNumber).HasColumnName("receipt_number").HasMaxLength(25).IsRequired();
        builder.HasIndex(a => a.ReceiptNumber).IsUnique();

        builder.Property(a => a.CustomerId).HasColumnName("customer_id").IsRequired(false);
        builder.HasIndex(a => a.CustomerId);

        builder.Property(a => a.CompanyId).HasColumnName("company_id").IsRequired(false);
        builder.HasIndex(a => a.CompanyId);

        builder.Property(a => a.Amount).HasColumnName("amount").HasPrecision(12, 2).IsRequired();
        builder.Property(a => a.AllocatedAmount).HasColumnName("allocated_amount").HasPrecision(12, 2).HasDefaultValue(0.00m).IsRequired();
        builder.Property(a => a.UnallocatedBalance).HasColumnName("unallocated_balance").HasPrecision(12, 2).IsRequired();

        builder.Property(a => a.PaymentDate).HasColumnName("payment_date").HasColumnType("datetime").IsRequired();
        builder.Property(a => a.PaymentMethod).HasColumnName("payment_method").HasMaxLength(50).HasDefaultValue("Bank Transfer").IsRequired();
        builder.Property(a => a.PaymentReference).HasColumnName("payment_reference").HasMaxLength(100).IsRequired(false);
        builder.Property(a => a.Notes).HasColumnName("notes").HasMaxLength(1000).IsRequired(false);

        builder.Property(a => a.CreatedByUserId).HasColumnName("created_by_user_id").IsRequired(false);
        builder.Property(a => a.CreatedByName).HasColumnName("created_by_name").HasMaxLength(100).IsRequired(false);

        builder.Property(a => a.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(a => a.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(a => a.Customer)
            .WithMany(c => c.AdvancePayments)
            .HasForeignKey(a => a.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(a => a.Company)
            .WithMany(c => c.AdvancePayments)
            .HasForeignKey(a => a.CompanyId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
