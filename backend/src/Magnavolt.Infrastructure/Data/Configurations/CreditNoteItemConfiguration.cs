using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class CreditNoteItemConfiguration : IEntityTypeConfiguration<CreditNoteItem>
{
    public void Configure(EntityTypeBuilder<CreditNoteItem> builder)
    {
        builder.ToTable("credit_note_items");

        builder.HasKey(i => i.Id);
        builder.Property(i => i.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(i => i.CreditNoteId).HasColumnName("credit_note_id").IsRequired();
        builder.HasIndex(i => i.CreditNoteId);

        builder.Property(i => i.Description).HasColumnName("description").HasMaxLength(500).IsRequired();
        builder.Property(i => i.Quantity).HasColumnName("quantity").IsRequired();
        builder.Property(i => i.UnitPrice).HasColumnName("unit_price").HasPrecision(12, 2).IsRequired();
        builder.Property(i => i.TotalPrice).HasColumnName("total_price").HasPrecision(12, 2).IsRequired();

        builder.HasOne(i => i.CreditNote)
            .WithMany(c => c.Items)
            .HasForeignKey(i => i.CreditNoteId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
