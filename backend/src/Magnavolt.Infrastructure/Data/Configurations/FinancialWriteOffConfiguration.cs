using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class FinancialWriteOffConfiguration : IEntityTypeConfiguration<FinancialWriteOff>
{
    public void Configure(EntityTypeBuilder<FinancialWriteOff> builder)
    {
        builder.ToTable("financial_write_offs");

        builder.HasKey(w => w.Id);
        builder.Property(w => w.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(w => w.ReferenceNumber).HasColumnName("reference_number").HasMaxLength(25).IsRequired();
        builder.HasIndex(w => w.ReferenceNumber).IsUnique();

        builder.Property(w => w.CustomerId).HasColumnName("customer_id").IsRequired(false);
        builder.HasIndex(w => w.CustomerId);

        builder.Property(w => w.CompanyId).HasColumnName("company_id").IsRequired(false);
        builder.HasIndex(w => w.CompanyId);

        builder.Property(w => w.InvoiceId).HasColumnName("invoice_id").IsRequired();
        builder.HasIndex(w => w.InvoiceId);

        builder.Property(w => w.Amount).HasColumnName("amount").HasPrecision(12, 2).IsRequired();
        builder.Property(w => w.Reason).HasColumnName("reason").HasMaxLength(500).IsRequired();
        builder.Property(w => w.WrittenOffAt).HasColumnName("written_off_at").HasColumnType("datetime").IsRequired();
        builder.Property(w => w.AuthorizedByUserId).HasColumnName("authorized_by_user_id").IsRequired();
        builder.Property(w => w.AuthorizedByName).HasColumnName("authorized_by_name").HasMaxLength(100).IsRequired(false);
        builder.Property(w => w.Notes).HasColumnName("notes").HasMaxLength(1000).IsRequired(false);
        builder.Property(w => w.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(w => w.Customer)
            .WithMany(c => c.WriteOffs)
            .HasForeignKey(w => w.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(w => w.Company)
            .WithMany(c => c.WriteOffs)
            .HasForeignKey(w => w.CompanyId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(w => w.Invoice)
            .WithMany(i => i.WriteOffs)
            .HasForeignKey(w => w.InvoiceId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
