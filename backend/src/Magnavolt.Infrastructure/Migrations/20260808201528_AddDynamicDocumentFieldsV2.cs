using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Magnavolt.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddDynamicDocumentFieldsV2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<long>(
                name: "ApprovedByStaffId",
                table: "quotations",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Notes",
                table: "quotations",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "PaymentTerms",
                table: "quotations",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<long>(
                name: "PreparedByStaffId",
                table: "quotations",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<long>(
                name: "ReviewedByStaffId",
                table: "quotations",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ScopeSummary",
                table: "quotations",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<DateTime>(
                name: "ValidUntil",
                table: "quotations",
                type: "datetime(6)",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<string>(
                name: "WarrantyDescription",
                table: "quotations",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<int>(
                name: "WarrantyDuration",
                table: "quotations",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "WarrantyUnit",
                table: "quotations",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<long>(
                name: "ApprovedByStaffId",
                table: "invoices",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "DueDate",
                table: "invoices",
                type: "datetime(6)",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<bool>(
                name: "HasBankOverride",
                table: "invoices",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "Notes",
                table: "invoices",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "OverrideBankAccountName",
                table: "invoices",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "OverrideBankName",
                table: "invoices",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "OverrideIban",
                table: "invoices",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "OverrideSwiftCode",
                table: "invoices",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<long>(
                name: "PreparedByStaffId",
                table: "invoices",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<long>(
                name: "ReviewedByStaffId",
                table: "invoices",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ScopeSummary",
                table: "invoices",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "WarrantyDescription",
                table: "invoices",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<int>(
                name: "WarrantyDuration",
                table: "invoices",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "WarrantyUnit",
                table: "invoices",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "BankAccountName",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "BankName",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "ContactEmail",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "ContactPhone",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "DefaultFooterText",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "DefaultPaymentTerms",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "DefaultWarrantyDescription",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<int>(
                name: "DefaultWarrantyDuration",
                table: "companies",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "DefaultWarrantyUnit",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "Iban",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "SwiftCode",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "Website",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");



            migrationBuilder.UpdateData(
                table: "companies",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "BankAccountName", "BankName", "ContactEmail", "ContactPhone", "DefaultFooterText", "DefaultPaymentTerms", "DefaultWarrantyDescription", "DefaultWarrantyDuration", "DefaultWarrantyUnit", "Iban", "SwiftCode", "Website" },
                values: new object[] { "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)", "info@magnavolt.ae", "+971 4 888 9900", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE", "Net 30 Days", "Commercial warranty on OEM spare parts & workmanship", 90, "Days", "AE48 0260 0000 1234 5678 901", "CBDUAE2X", "www.magnavolt.ae" });

            migrationBuilder.UpdateData(
                table: "companies",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "BankAccountName", "BankName", "ContactEmail", "ContactPhone", "DefaultFooterText", "DefaultPaymentTerms", "DefaultWarrantyDescription", "DefaultWarrantyDuration", "DefaultWarrantyUnit", "Iban", "SwiftCode", "Website" },
                values: new object[] { "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)", "info@magnavolt.ae", "+971 4 888 9900", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE", "Net 30 Days", "Commercial warranty on OEM spare parts & workmanship", 90, "Days", "AE48 0260 0000 1234 5678 901", "CBDUAE2X", "www.magnavolt.ae" });

            migrationBuilder.CreateIndex(
                name: "IX_quotations_ApprovedByStaffId",
                table: "quotations",
                column: "ApprovedByStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_quotations_PreparedByStaffId",
                table: "quotations",
                column: "PreparedByStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_quotations_ReviewedByStaffId",
                table: "quotations",
                column: "ReviewedByStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_invoices_ApprovedByStaffId",
                table: "invoices",
                column: "ApprovedByStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_invoices_PreparedByStaffId",
                table: "invoices",
                column: "PreparedByStaffId");

            migrationBuilder.CreateIndex(
                name: "IX_invoices_ReviewedByStaffId",
                table: "invoices",
                column: "ReviewedByStaffId");

            migrationBuilder.AddForeignKey(
                name: "FK_invoices_staff_members_ApprovedByStaffId",
                table: "invoices",
                column: "ApprovedByStaffId",
                principalTable: "staff_members",
                principalColumn: "id");

            migrationBuilder.AddForeignKey(
                name: "FK_invoices_staff_members_PreparedByStaffId",
                table: "invoices",
                column: "PreparedByStaffId",
                principalTable: "staff_members",
                principalColumn: "id");

            migrationBuilder.AddForeignKey(
                name: "FK_invoices_staff_members_ReviewedByStaffId",
                table: "invoices",
                column: "ReviewedByStaffId",
                principalTable: "staff_members",
                principalColumn: "id");

            migrationBuilder.AddForeignKey(
                name: "FK_quotations_staff_members_ApprovedByStaffId",
                table: "quotations",
                column: "ApprovedByStaffId",
                principalTable: "staff_members",
                principalColumn: "id");

            migrationBuilder.AddForeignKey(
                name: "FK_quotations_staff_members_PreparedByStaffId",
                table: "quotations",
                column: "PreparedByStaffId",
                principalTable: "staff_members",
                principalColumn: "id");

            migrationBuilder.AddForeignKey(
                name: "FK_quotations_staff_members_ReviewedByStaffId",
                table: "quotations",
                column: "ReviewedByStaffId",
                principalTable: "staff_members",
                principalColumn: "id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_invoices_staff_members_ApprovedByStaffId",
                table: "invoices");

            migrationBuilder.DropForeignKey(
                name: "FK_invoices_staff_members_PreparedByStaffId",
                table: "invoices");

            migrationBuilder.DropForeignKey(
                name: "FK_invoices_staff_members_ReviewedByStaffId",
                table: "invoices");

            migrationBuilder.DropForeignKey(
                name: "FK_quotations_staff_members_ApprovedByStaffId",
                table: "quotations");

            migrationBuilder.DropForeignKey(
                name: "FK_quotations_staff_members_PreparedByStaffId",
                table: "quotations");

            migrationBuilder.DropForeignKey(
                name: "FK_quotations_staff_members_ReviewedByStaffId",
                table: "quotations");

            migrationBuilder.DropIndex(
                name: "IX_quotations_ApprovedByStaffId",
                table: "quotations");

            migrationBuilder.DropIndex(
                name: "IX_quotations_PreparedByStaffId",
                table: "quotations");

            migrationBuilder.DropIndex(
                name: "IX_quotations_ReviewedByStaffId",
                table: "quotations");

            migrationBuilder.DropIndex(
                name: "IX_invoices_ApprovedByStaffId",
                table: "invoices");

            migrationBuilder.DropIndex(
                name: "IX_invoices_PreparedByStaffId",
                table: "invoices");

            migrationBuilder.DropIndex(
                name: "IX_invoices_ReviewedByStaffId",
                table: "invoices");

            migrationBuilder.DeleteData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 5L);

            migrationBuilder.DeleteData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 6L);

            migrationBuilder.DropColumn(
                name: "ApprovedByStaffId",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "Notes",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "PaymentTerms",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "PreparedByStaffId",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "ReviewedByStaffId",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "ScopeSummary",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "ValidUntil",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "WarrantyDescription",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "WarrantyDuration",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "WarrantyUnit",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "ApprovedByStaffId",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "DueDate",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "HasBankOverride",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "Notes",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "OverrideBankAccountName",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "OverrideBankName",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "OverrideIban",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "OverrideSwiftCode",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "PreparedByStaffId",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "ReviewedByStaffId",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "ScopeSummary",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "WarrantyDescription",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "WarrantyDuration",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "WarrantyUnit",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "BankAccountName",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "BankName",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "ContactEmail",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "ContactPhone",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "DefaultFooterText",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "DefaultPaymentTerms",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "DefaultWarrantyDescription",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "DefaultWarrantyDuration",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "DefaultWarrantyUnit",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "Iban",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "SwiftCode",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "Website",
                table: "companies");
        }
    }
}
