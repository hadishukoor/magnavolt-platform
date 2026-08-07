using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Magnavolt.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UpdateAdminPasswordHash : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "users",
                keyColumn: "id",
                keyValue: 1L,
                column: "password_hash",
                value: "$2a$11$e/y.yY24t7R5hHkK6.m9/.W5x3R/8V6C0O2b8B.kZ9j8m7L6n5P4Q");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "users",
                keyColumn: "id",
                keyValue: 1L,
                column: "password_hash",
                value: "$2a$11$qD9/N2o5mE5rL5wL5a5a5uQ5a5a5a5a5a5a5a5a5a5a5a5a5a5a5a");
        }
    }
}
