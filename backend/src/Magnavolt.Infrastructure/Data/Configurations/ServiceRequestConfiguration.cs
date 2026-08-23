using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class ServiceRequestConfiguration : IEntityTypeConfiguration<ServiceRequest>
{
    public void Configure(EntityTypeBuilder<ServiceRequest> builder)
    {
        builder.ToTable("service_requests");

        builder.HasKey(s => s.Id);
        builder.Property(s => s.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(s => s.ReferenceCode).HasColumnName("reference_code").HasMaxLength(20).IsRequired();
        builder.HasIndex(s => s.ReferenceCode).IsUnique();

        builder.Property(s => s.CustomerId).HasColumnName("customer_id").IsRequired(false);
        builder.HasIndex(s => s.CustomerId);
        builder.Property(s => s.EquipmentId).HasColumnName("equipment_id").IsRequired(false);
        builder.Property(s => s.AssignedStaffMemberId).HasColumnName("assigned_staff_member_id").IsRequired(false);
        builder.HasIndex(s => s.AssignedStaffMemberId);
        builder.Property(s => s.Priority).HasColumnName("priority").HasMaxLength(20).HasConversion<string>().HasDefaultValue(Magnavolt.Core.Enums.ServicePriority.Normal).IsRequired();
        builder.Property(s => s.Status).HasColumnName("status").HasMaxLength(30).HasConversion<string>().HasDefaultValue(Magnavolt.Core.Enums.ServiceRequestStatus.PendingReview).IsRequired();
        builder.HasIndex(s => s.Status);
        builder.Property(s => s.ServiceType).HasColumnName("service_type").HasMaxLength(20).HasConversion<string>().HasDefaultValue(Magnavolt.Core.Enums.ServiceRequestType.Standard).IsRequired();
        builder.Property(s => s.PreferredVisitDate).HasColumnName("preferred_visit_date").HasColumnType("datetime").IsRequired(false);
        builder.Property(s => s.ProblemDescription).HasColumnName("problem_description").IsRequired();

        // Snapshot Contact & Location Fields
        builder.Property(s => s.BusinessName).HasColumnName("business_name").HasMaxLength(150).IsRequired(false);
        builder.Property(s => s.ContactPerson).HasColumnName("contact_person").HasMaxLength(100).IsRequired(false);
        builder.Property(s => s.CustomerPhone).HasColumnName("customer_phone").HasMaxLength(50).IsRequired(false);
        builder.Property(s => s.WhatsAppNumber).HasColumnName("whatsapp_number").HasMaxLength(50).IsRequired(false);
        builder.Property(s => s.LocationArea).HasColumnName("location_area").HasMaxLength(100).IsRequired(false);
        builder.Property(s => s.ServiceAddress).HasColumnName("service_address").HasMaxLength(300).IsRequired(false);
        builder.Property(s => s.LandmarkNotes).HasColumnName("landmark_notes").HasMaxLength(300).IsRequired(false);

        // Extended Location & Map Configuration
        builder.Property(s => s.LocationName).HasColumnName("location_name").HasMaxLength(150).IsRequired(false);
        builder.Property(s => s.MapUrl).HasColumnName("map_url").HasMaxLength(1000).IsRequired(false);
        builder.Property(s => s.Latitude).HasColumnName("latitude").IsRequired(false);
        builder.Property(s => s.Longitude).HasColumnName("longitude").IsRequired(false);
        builder.Property(s => s.CreationSource).HasColumnName("creation_source").HasMaxLength(50).IsRequired(false);
        builder.Property(s => s.CreatedByUserId).HasColumnName("created_by_user_id").IsRequired(false);

        // Snapshot Machinery & Notes Fields
        builder.Property(s => s.EquipmentType).HasColumnName("equipment_type").HasMaxLength(100).IsRequired(false);
        builder.Property(s => s.EquipmentModel).HasColumnName("equipment_model").HasMaxLength(100).IsRequired(false);
        builder.Property(s => s.AdditionalNotes).HasColumnName("additional_notes").IsRequired(false);

        builder.Property(s => s.DiagnosticFindings).HasColumnName("diagnostic_findings").IsRequired(false);
        builder.Property(s => s.RecommendedScope).HasColumnName("recommended_scope").IsRequired(false);
        builder.Property(s => s.EstimatedLaborHours).HasColumnName("estimated_labor_hours").HasPrecision(10, 2).IsRequired(false);
        builder.Property(s => s.DiagnosedAt).HasColumnName("diagnosed_at").HasColumnType("datetime").IsRequired(false);
        builder.Property(s => s.ClosedAt).HasColumnName("closed_at").HasColumnType("datetime").IsRequired(false);
        builder.Property(s => s.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(s => s.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP").IsRequired();

        builder.HasOne(s => s.Customer)
            .WithMany(c => c.ServiceRequests)
            .HasForeignKey(s => s.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(s => s.Equipment)
            .WithMany(e => e.ServiceRequests)
            .HasForeignKey(s => s.EquipmentId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(s => s.AssignedStaffMember)
            .WithMany(st => st.AssignedServiceRequests)
            .HasForeignKey(s => s.AssignedStaffMemberId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(s => s.CreatedByUser)
            .WithMany()
            .HasForeignKey(s => s.CreatedByUserId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
