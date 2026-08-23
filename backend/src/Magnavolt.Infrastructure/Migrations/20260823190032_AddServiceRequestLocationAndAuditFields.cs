using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Magnavolt.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddServiceRequestLocationAndAuditFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<long>(
                name: "created_by_user_id",
                table: "service_requests",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "creation_source",
                table: "service_requests",
                type: "varchar(50)",
                maxLength: 50,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<double>(
                name: "latitude",
                table: "service_requests",
                type: "double",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "location_name",
                table: "service_requests",
                type: "varchar(150)",
                maxLength: 150,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<double>(
                name: "longitude",
                table: "service_requests",
                type: "double",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "map_url",
                table: "service_requests",
                type: "varchar(1000)",
                maxLength: 1000,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_service_requests_created_by_user_id",
                table: "service_requests",
                column: "created_by_user_id");

            migrationBuilder.AddForeignKey(
                name: "FK_service_requests_users_created_by_user_id",
                table: "service_requests",
                column: "created_by_user_id",
                principalTable: "users",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_service_requests_users_created_by_user_id",
                table: "service_requests");

            migrationBuilder.DropIndex(
                name: "IX_service_requests_created_by_user_id",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "created_by_user_id",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "creation_source",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "latitude",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "location_name",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "longitude",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "map_url",
                table: "service_requests");
        }
    }
}
