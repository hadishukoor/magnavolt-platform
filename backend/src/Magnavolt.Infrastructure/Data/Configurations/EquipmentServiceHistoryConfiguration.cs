using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class EquipmentServiceHistoryConfiguration : IEntityTypeConfiguration<EquipmentServiceHistory>
{
    public void Configure(EntityTypeBuilder<EquipmentServiceHistory> builder)
    {
        builder.ToTable("equipment_service_history");

        builder.HasKey(esh => esh.Id);
        builder.Property(esh => esh.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(esh => esh.EquipmentId).HasColumnName("equipment_id").IsRequired();
        builder.Property(esh => esh.ServiceRequestId).HasColumnName("service_request_id").IsRequired();
        builder.Property(esh => esh.PerformedByUserId).HasColumnName("performed_by_user_id").IsRequired();
        builder.Property(esh => esh.VisitDate).HasColumnName("visit_date").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(esh => esh.WorkSummary).HasColumnName("work_summary").IsRequired();

        builder.HasOne(esh => esh.Equipment)
            .WithMany(e => e.ServiceHistories)
            .HasForeignKey(esh => esh.EquipmentId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(esh => esh.ServiceRequest)
            .WithMany(sr => sr.ServiceHistories)
            .HasForeignKey(esh => esh.ServiceRequestId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(esh => esh.PerformedByUser)
            .WithMany(u => u.ServiceHistoriesPerformed)
            .HasForeignKey(esh => esh.PerformedByUserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
