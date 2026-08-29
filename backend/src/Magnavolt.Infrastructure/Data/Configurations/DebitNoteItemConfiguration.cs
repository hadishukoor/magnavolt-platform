using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class DebitNoteItemConfiguration : IEntityTypeConfiguration<DebitNoteItem>
{
    public void Configure(EntityTypeBuilder<DebitNoteItem> builder)
    {
        builder.ToTable("debit_note_items");

        builder.HasKey(i => i.Id);
        builder.Property(i => i.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(i => i.DebitNoteId).HasColumnName("debit_note_id").IsRequired();
        builder.HasIndex(i => i.DebitNoteId);

        builder.Property(i => i.Description).HasColumnName("description").HasMaxLength(500).IsRequired();
        builder.Property(i => i.Quantity).HasColumnName("quantity").IsRequired();
        builder.Property(i => i.UnitPrice).HasColumnName("unit_price").HasPrecision(12, 2).IsRequired();
        builder.Property(i => i.TotalPrice).HasColumnName("total_price").HasPrecision(12, 2).IsRequired();

        builder.HasOne(i => i.DebitNote)
            .WithMany(d => d.Items)
            .HasForeignKey(i => i.DebitNoteId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
