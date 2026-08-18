using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data.Configurations;

public class RefreshTokenConfiguration : IEntityTypeConfiguration<RefreshToken>
{
    public void Configure(EntityTypeBuilder<RefreshToken> builder)
    {
        builder.ToTable("refresh_tokens");

        builder.HasKey(r => r.Id);
        builder.Property(r => r.Id).HasColumnName("id").ValueGeneratedOnAdd();

        builder.Property(r => r.UserId).HasColumnName("user_id").IsRequired();
        builder.Property(r => r.Token).HasColumnName("token").HasMaxLength(255).IsRequired();
        builder.HasIndex(r => r.Token).IsUnique();

        builder.Property(r => r.SessionId).HasColumnName("session_id").HasMaxLength(100).IsRequired(false);
        builder.HasIndex(r => r.SessionId);

        builder.Property(r => r.ExpiresAt).HasColumnName("expires_at").HasColumnType("datetime").IsRequired();
        builder.Property(r => r.CreatedAt).HasColumnName("created_at").HasColumnType("datetime").HasDefaultValueSql("CURRENT_TIMESTAMP").IsRequired();
        builder.Property(r => r.CreatedByIp).HasColumnName("created_by_ip").HasMaxLength(50).IsRequired(false);
        builder.Property(r => r.RevokedAt).HasColumnName("revoked_at").HasColumnType("datetime").IsRequired(false);
        builder.Property(r => r.RevokedByIp).HasColumnName("revoked_by_ip").HasMaxLength(50).IsRequired(false);
        builder.Property(r => r.ReplacedByToken).HasColumnName("replaced_by_token").HasMaxLength(255).IsRequired(false);

        builder.Ignore(r => r.IsExpired);
        builder.Ignore(r => r.IsRevoked);
        builder.Ignore(r => r.IsActive);

        builder.HasOne(r => r.User)
            .WithMany(u => u.RefreshTokens)
            .HasForeignKey(r => r.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
