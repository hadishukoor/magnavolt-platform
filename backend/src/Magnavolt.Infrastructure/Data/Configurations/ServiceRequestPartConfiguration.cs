using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class ServiceRequestPartConfiguration : IEntityTypeConfiguration<ServiceRequestPart>
{
    public void Configure(EntityTypeBuilder<ServiceRequestPart> builder)
    {
        builder.ToTable("service_request_parts");

        builder.HasKey(s => s.Id);
        builder.Property(s => s.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(s => s.ServiceRequestId).HasColumnName("service_request_id").IsRequired();
        builder.Property(s => s.PartId).HasColumnName("part_id").IsRequired(false);

        builder.Property(s => s.PartSource).HasColumnName("part_source").HasMaxLength(20).HasDefaultValue("Catalog").IsRequired();
        builder.Property(s => s.PartNumber).HasColumnName("part_number").HasMaxLength(50).IsRequired();
        builder.Property(s => s.PartName).HasColumnName("part_name").HasMaxLength(150).IsRequired();
        builder.Property(s => s.Description).HasColumnName("description").HasMaxLength(500).IsRequired(false);
        builder.Property(s => s.Supplier).HasColumnName("supplier").HasMaxLength(150).IsRequired(false);
        builder.Property(s => s.Quantity).HasColumnName("quantity").HasDefaultValue(1).IsRequired();
        builder.Property(s => s.UnitPrice).HasColumnName("unit_price").HasColumnType("decimal(18,2)").HasDefaultValue(0.00m).IsRequired();
        builder.Property(s => s.TotalPrice).HasColumnName("total_price").HasColumnType("decimal(18,2)").HasDefaultValue(0.00m).IsRequired();
        builder.Property(s => s.Notes).HasColumnName("notes").HasMaxLength(255).IsRequired(false);

        builder.Property(s => s.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(s => s.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(s => s.ServiceRequest)
            .WithMany(sr => sr.RequiredParts)
            .HasForeignKey(s => s.ServiceRequestId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(s => s.Part)
            .WithMany(p => p.ServiceRequestParts)
            .HasForeignKey(s => s.PartId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(s => s.ServiceRequestId);
        builder.HasIndex(s => s.PartId);
    }
}
