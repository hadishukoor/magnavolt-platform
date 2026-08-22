using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class StockMovementConfiguration : IEntityTypeConfiguration<StockMovement>
{
    public void Configure(EntityTypeBuilder<StockMovement> builder)
    {
        builder.ToTable("stock_movements");

        builder.HasKey(sm => sm.Id);
        builder.Property(sm => sm.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(sm => sm.PartId).HasColumnName("part_id").IsRequired();
        builder.HasOne(sm => sm.Part)
            .WithMany(p => p.StockMovements)
            .HasForeignKey(sm => sm.PartId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Property(sm => sm.MovementType).HasColumnName("movement_type").HasMaxLength(50).IsRequired();
        builder.Property(sm => sm.QuantityBefore).HasColumnName("quantity_before").IsRequired();
        builder.Property(sm => sm.QuantityDelta).HasColumnName("quantity_delta").IsRequired();
        builder.Property(sm => sm.QuantityAfter).HasColumnName("quantity_after").IsRequired();

        builder.Property(sm => sm.ReferenceType).HasColumnName("reference_type").HasMaxLength(50).IsRequired(false);
        builder.Property(sm => sm.ReferenceId).HasColumnName("reference_id").IsRequired(false);
        builder.Property(sm => sm.ReferenceCode).HasColumnName("reference_code").HasMaxLength(50).IsRequired(false);

        builder.Property(sm => sm.Reason).HasColumnName("reason").HasMaxLength(255).IsRequired();
        builder.Property(sm => sm.Notes).HasColumnName("notes").HasColumnType("text").IsRequired(false);

        builder.Property(sm => sm.PerformedByUserId).HasColumnName("performed_by_user_id").IsRequired(false);
        builder.Property(sm => sm.PerformedByUserName).HasColumnName("performed_by_user_name").HasMaxLength(100).IsRequired(false);

        builder.Property(sm => sm.CreatedAt).HasColumnName("created_at").HasColumnType("datetime(6)").HasDefaultValueSql("CURRENT_TIMESTAMP(6)").IsRequired();

        builder.HasIndex(sm => sm.PartId);
        builder.HasIndex(sm => sm.CreatedAt);
        builder.HasIndex(sm => sm.MovementType);
        builder.HasIndex(sm => sm.ReferenceCode);
    }
}
