using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class CustomerLocationConfiguration : IEntityTypeConfiguration<CustomerLocation>
{
    public void Configure(EntityTypeBuilder<CustomerLocation> builder)
    {
        builder.ToTable("customer_locations");

        builder.HasKey(l => l.Id);
        builder.Property(l => l.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(l => l.CustomerId).HasColumnName("customer_id").IsRequired();
        builder.Property(l => l.LocationName).HasColumnName("location_name").HasMaxLength(150).IsRequired();
        builder.Property(l => l.Address).HasColumnName("address").HasMaxLength(255).IsRequired();
        builder.Property(l => l.Area).HasColumnName("area").HasMaxLength(100).IsRequired(false);
        builder.Property(l => l.City).HasColumnName("city").HasMaxLength(100).HasDefaultValue("Dubai").IsRequired();
        builder.Property(l => l.LandmarkNotes).HasColumnName("landmark_notes").HasMaxLength(255).IsRequired(false);
        builder.Property(l => l.MapUrl).HasColumnName("map_url").HasMaxLength(500).IsRequired(false);
        builder.Property(l => l.Latitude).HasColumnName("latitude").IsRequired(false);
        builder.Property(l => l.Longitude).HasColumnName("longitude").IsRequired(false);
        builder.Property(l => l.ContactPerson).HasColumnName("contact_person").HasMaxLength(100).IsRequired(false);
        builder.Property(l => l.ContactPhone).HasColumnName("contact_phone").HasMaxLength(50).IsRequired(false);
        builder.Property(l => l.IsPrimary).HasColumnName("is_primary").HasDefaultValue(false).IsRequired();
        builder.Property(l => l.IsArchived).HasColumnName("is_archived").HasDefaultValue(false).IsRequired();
        builder.Property(l => l.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(l => l.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP").IsRequired();

        builder.HasIndex(l => l.CustomerId);
        builder.HasIndex(l => l.LocationName);

        builder.HasOne(l => l.Customer)
            .WithMany(c => c.Locations)
            .HasForeignKey(l => l.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
