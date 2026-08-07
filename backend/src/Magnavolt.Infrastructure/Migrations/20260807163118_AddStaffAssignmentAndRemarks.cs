using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Magnavolt.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddStaffAssignmentAndRemarks : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "expertise",
                table: "staff_members",
                type: "varchar(255)",
                maxLength: 255,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(150)",
                oldMaxLength: 150)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<DateTime>(
                name: "created_at",
                table: "staff_members",
                type: "datetime",
                nullable: false,
                defaultValueSql: "CURRENT_TIMESTAMP");

            migrationBuilder.AddColumn<string>(
                name: "remarks",
                table: "staff_members",
                type: "varchar(255)",
                maxLength: 255,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<DateTime>(
                name: "updated_at",
                table: "staff_members",
                type: "datetime",
                nullable: false,
                defaultValueSql: "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP");

            migrationBuilder.AddColumn<long>(
                name: "assigned_staff_member_id",
                table: "service_requests",
                type: "bigint",
                nullable: true);

            migrationBuilder.UpdateData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 1L,
                column: "assigned_staff_member_id",
                value: null);

            migrationBuilder.UpdateData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 2L,
                column: "assigned_staff_member_id",
                value: null);

            migrationBuilder.CreateIndex(
                name: "IX_service_requests_assigned_staff_member_id",
                table: "service_requests",
                column: "assigned_staff_member_id");

            migrationBuilder.AddForeignKey(
                name: "FK_service_requests_staff_members_assigned_staff_member_id",
                table: "service_requests",
                column: "assigned_staff_member_id",
                principalTable: "staff_members",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_service_requests_staff_members_assigned_staff_member_id",
                table: "service_requests");

            migrationBuilder.DropIndex(
                name: "IX_service_requests_assigned_staff_member_id",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "created_at",
                table: "staff_members");

            migrationBuilder.DropColumn(
                name: "remarks",
                table: "staff_members");

            migrationBuilder.DropColumn(
                name: "updated_at",
                table: "staff_members");

            migrationBuilder.DropColumn(
                name: "assigned_staff_member_id",
                table: "service_requests");

            migrationBuilder.AlterColumn<string>(
                name: "expertise",
                table: "staff_members",
                type: "varchar(150)",
                maxLength: 150,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(255)",
                oldMaxLength: 255)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");
        }
    }
}
