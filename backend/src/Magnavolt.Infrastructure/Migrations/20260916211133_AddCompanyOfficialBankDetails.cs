using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Magnavolt.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddCompanyOfficialBankDetails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BankAccountNumber",
                table: "companies",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "BankBranch",
                table: "companies",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.UpdateData(
                table: "companies",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "BankName", "BankAccountName", "BankAccountNumber", "Iban", "BankBranch", "SwiftCode" },
                values: new object[] { "RAK Bank", "Magnavolt Technical Services LLC - S.P.C", "0393735724001", "AE100400000039375724001", "Mussaffah, Abu Dhabi", "" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BankAccountNumber",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "BankBranch",
                table: "companies");
        }
    }
}
