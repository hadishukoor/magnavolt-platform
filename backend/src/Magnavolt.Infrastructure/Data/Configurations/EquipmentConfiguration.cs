using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class EquipmentConfiguration : IEntityTypeConfiguration<Equipment>
{
    public void Configure(EntityTypeBuilder<Equipment> builder)
    {
        builder.ToTable("equipment");

        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(e => e.CompanyId).HasColumnName("company_id").IsRequired();
        builder.Property(e => e.EquipmentType).HasColumnName("equipment_type").HasMaxLength(50).IsRequired();
        builder.Property(e => e.Brand).HasColumnName("brand").HasMaxLength(50).IsRequired();
        builder.Property(e => e.Model).HasColumnName("model").HasMaxLength(50).IsRequired();
        builder.Property(e => e.SerialNumber).HasColumnName("serial_number").HasMaxLength(50).IsRequired();
        builder.Property(e => e.LocationNotes).HasColumnName("location_notes").HasMaxLength(255).IsRequired(false);
        builder.Property(e => e.IsArchived).HasColumnName("is_archived").HasDefaultValue(false).IsRequired();
        builder.Property(e => e.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(e => e.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(e => e.Company)
            .WithMany(comp => comp.Equipment)
            .HasForeignKey(e => e.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
