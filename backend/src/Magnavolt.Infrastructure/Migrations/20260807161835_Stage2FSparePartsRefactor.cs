using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Magnavolt.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class Stage2FSparePartsRefactor : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "price_aed",
                table: "parts");

            migrationBuilder.AddColumn<decimal>(
                name: "default_selling_price",
                table: "parts",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m);

            migrationBuilder.AddColumn<string>(
                name: "description",
                table: "parts",
                type: "text",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<bool>(
                name: "is_active",
                table: "parts",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<int>(
                name: "minimum_stock_quantity",
                table: "parts",
                type: "int",
                nullable: false,
                defaultValue: 5);

            migrationBuilder.AddColumn<int>(
                name: "stock_quantity",
                table: "parts",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<DateTime>(
                name: "updated_at",
                table: "parts",
                type: "datetime(6)",
                nullable: false,
                defaultValueSql: "CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "default_selling_price",
                table: "parts");

            migrationBuilder.DropColumn(
                name: "description",
                table: "parts");

            migrationBuilder.DropColumn(
                name: "is_active",
                table: "parts");

            migrationBuilder.DropColumn(
                name: "minimum_stock_quantity",
                table: "parts");

            migrationBuilder.DropColumn(
                name: "stock_quantity",
                table: "parts");

            migrationBuilder.DropColumn(
                name: "updated_at",
                table: "parts");

            migrationBuilder.AddColumn<decimal>(
                name: "price_aed",
                table: "parts",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m);
        }
    }
}
