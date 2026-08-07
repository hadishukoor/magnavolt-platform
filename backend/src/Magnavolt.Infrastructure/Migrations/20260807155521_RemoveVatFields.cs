using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Magnavolt.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RemoveVatFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "vat_amount",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "vat_rate",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "vat_amount",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "vat_rate",
                table: "invoices");

            migrationBuilder.UpdateData(
                table: "users",
                keyColumn: "id",
                keyValue: 1L,
                column: "password_hash",
                value: "$2a$11$cgKP7K7iU0KlzzHjMcJbSePIwFTJD1b03rLdTPX6PMdtye1ETqM8m");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "vat_amount",
                table: "quotations",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m);

            migrationBuilder.AddColumn<decimal>(
                name: "vat_rate",
                table: "quotations",
                type: "decimal(5,2)",
                precision: 5,
                scale: 2,
                nullable: false,
                defaultValue: 5.00m);

            migrationBuilder.AddColumn<decimal>(
                name: "vat_amount",
                table: "invoices",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m);

            migrationBuilder.AddColumn<decimal>(
                name: "vat_rate",
                table: "invoices",
                type: "decimal(5,2)",
                precision: 5,
                scale: 2,
                nullable: false,
                defaultValue: 5.00m);

            migrationBuilder.UpdateData(
                table: "users",
                keyColumn: "id",
                keyValue: 1L,
                column: "password_hash",
                value: "$2a$11$e/y.yY24t7R5hHkK6.m9/.W5x3R/8V6C0O2b8B.kZ9j8m7L6n5P4Q");
        }
    }
}
