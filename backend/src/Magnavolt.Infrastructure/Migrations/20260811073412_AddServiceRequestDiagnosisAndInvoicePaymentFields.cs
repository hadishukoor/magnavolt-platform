using System;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Magnavolt.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddServiceRequestDiagnosisAndInvoicePaymentFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "diagnosed_at",
                table: "service_requests",
                type: "datetime",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "diagnostic_findings",
                table: "service_requests",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<decimal>(
                name: "estimated_labor_hours",
                table: "service_requests",
                type: "decimal(10,2)",
                precision: 10,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "recommended_scope",
                table: "service_requests",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "ImageUrl",
                table: "parts",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<decimal>(
                name: "amount_paid",
                table: "invoices",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m);

            migrationBuilder.AddColumn<decimal>(
                name: "balance_due",
                table: "invoices",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m);

            migrationBuilder.AddColumn<string>(
                name: "DefaultCurrency",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "InvoiceFooterText",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "LogoUrl",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "QuotationFooterText",
                table: "companies",
                type: "longtext",
                nullable: false)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "action",
                table: "audit_logs",
                type: "varchar(1000)",
                maxLength: 1000,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(100)",
                oldMaxLength: 100)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "ServiceRequestAttachments",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    ServiceRequestId = table.Column<long>(type: "bigint", nullable: false),
                    StorageKey = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    OriginalFileName = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ContentType = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    FileSize = table.Column<long>(type: "bigint", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ServiceRequestAttachments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ServiceRequestAttachments_service_requests_ServiceRequestId",
                        column: x => x.ServiceRequestId,
                        principalTable: "service_requests",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "SparePartsOrders",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    OrderReference = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    Source = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CustomerId = table.Column<long>(type: "bigint", nullable: true),
                    CompanyId = table.Column<long>(type: "bigint", nullable: true),
                    CustomerName = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CustomerEmail = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CustomerPhone = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CompanyName = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    DeliveryAddress = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    City = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    DeliveryArea = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    DeliveryNotes = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Status = table.Column<int>(type: "int", nullable: false),
                    PaymentStatus = table.Column<int>(type: "int", nullable: false),
                    Subtotal = table.Column<decimal>(type: "decimal(65,30)", nullable: false),
                    DiscountAmount = table.Column<decimal>(type: "decimal(65,30)", nullable: false),
                    TotalAmount = table.Column<decimal>(type: "decimal(65,30)", nullable: false),
                    AmountReceived = table.Column<decimal>(type: "decimal(65,30)", nullable: false),
                    BalanceDue = table.Column<decimal>(type: "decimal(65,30)", nullable: false),
                    AdminNotes = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SparePartsOrders", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SparePartsOrders_companies_CompanyId",
                        column: x => x.CompanyId,
                        principalTable: "companies",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_SparePartsOrders_customers_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "customers",
                        principalColumn: "id");
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "SparePartsOrderItems",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    SparePartsOrderId = table.Column<long>(type: "bigint", nullable: false),
                    PartId = table.Column<long>(type: "bigint", nullable: false),
                    PartName = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    PartNumber = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Quantity = table.Column<int>(type: "int", nullable: false),
                    UnitPrice = table.Column<decimal>(type: "decimal(65,30)", nullable: false),
                    LineTotal = table.Column<decimal>(type: "decimal(65,30)", nullable: false),
                    TechnicalSpecifications = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SparePartsOrderItems", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SparePartsOrderItems_SparePartsOrders_SparePartsOrderId",
                        column: x => x.SparePartsOrderId,
                        principalTable: "SparePartsOrders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_SparePartsOrderItems_parts_PartId",
                        column: x => x.PartId,
                        principalTable: "parts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "SparePartsOrderPayments",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    SparePartsOrderId = table.Column<long>(type: "bigint", nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(65,30)", nullable: false),
                    PaymentDate = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    PaymentMethod = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    PaymentReference = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Notes = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SparePartsOrderPayments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SparePartsOrderPayments_SparePartsOrders_SparePartsOrderId",
                        column: x => x.SparePartsOrderId,
                        principalTable: "SparePartsOrders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.UpdateData(
                table: "companies",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "DefaultCurrency", "InvoiceFooterText", "LogoUrl", "QuotationFooterText" },
                values: new object[] { "AED", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Tax Invoice  |  P.O. Box 94821, Dubai, UAE", "assets/logo/primary/primary.png", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Quotation  |  P.O. Box 94821, Dubai, UAE" });

            migrationBuilder.UpdateData(
                table: "companies",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "DefaultCurrency", "InvoiceFooterText", "LogoUrl", "QuotationFooterText" },
                values: new object[] { "AED", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Tax Invoice  |  P.O. Box 94821, Dubai, UAE", "assets/logo/primary/primary.png", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Quotation  |  P.O. Box 94821, Dubai, UAE" });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 1L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 2L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 3L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 4L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 5L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 6L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 7L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 8L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 9L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 10L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 11L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 12L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 13L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 14L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 15L,
                column: "ImageUrl",
                value: null);

            migrationBuilder.UpdateData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "diagnosed_at", "diagnostic_findings", "estimated_labor_hours", "recommended_scope" },
                values: new object[] { null, null, null, null });

            migrationBuilder.UpdateData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "diagnosed_at", "diagnostic_findings", "estimated_labor_hours", "recommended_scope" },
                values: new object[] { null, null, null, null });

            migrationBuilder.InsertData(
                table: "staff_members",
                columns: new[] { "id", "created_at", "expertise", "is_active", "phone_number", "remarks", "staff_name", "updated_at" },
                values: new object[,]
                {
                    { 1L, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Lead Engineering Specialist", true, "+971501112233", "Electrolux & Girbau Certified Lead Engineer", "Tariq Al-Mansoori", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 2L, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Senior Laundry Systems Specialist", true, "+971554445566", "Washer-Extractor & Drive Systems Engineer", "Ahmed Hassan", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 3L, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Steam & Ironer Controls Specialist", true, "+971527778899", "Flatwork Ironers & Boiler Controls Specialist", "Rashid Khan", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.CreateIndex(
                name: "IX_ServiceRequestAttachments_ServiceRequestId",
                table: "ServiceRequestAttachments",
                column: "ServiceRequestId");

            migrationBuilder.CreateIndex(
                name: "IX_SparePartsOrderItems_PartId",
                table: "SparePartsOrderItems",
                column: "PartId");

            migrationBuilder.CreateIndex(
                name: "IX_SparePartsOrderItems_SparePartsOrderId",
                table: "SparePartsOrderItems",
                column: "SparePartsOrderId");

            migrationBuilder.CreateIndex(
                name: "IX_SparePartsOrderPayments_SparePartsOrderId",
                table: "SparePartsOrderPayments",
                column: "SparePartsOrderId");

            migrationBuilder.CreateIndex(
                name: "IX_SparePartsOrders_CompanyId",
                table: "SparePartsOrders",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_SparePartsOrders_CustomerId",
                table: "SparePartsOrders",
                column: "CustomerId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ServiceRequestAttachments");

            migrationBuilder.DropTable(
                name: "SparePartsOrderItems");

            migrationBuilder.DropTable(
                name: "SparePartsOrderPayments");

            migrationBuilder.DropTable(
                name: "SparePartsOrders");

            migrationBuilder.DeleteData(
                table: "staff_members",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "staff_members",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "staff_members",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DropColumn(
                name: "diagnosed_at",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "diagnostic_findings",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "estimated_labor_hours",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "recommended_scope",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "ImageUrl",
                table: "parts");

            migrationBuilder.DropColumn(
                name: "amount_paid",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "balance_due",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "DefaultCurrency",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "InvoiceFooterText",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "LogoUrl",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "QuotationFooterText",
                table: "companies");

            migrationBuilder.AlterColumn<string>(
                name: "action",
                table: "audit_logs",
                type: "varchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(1000)",
                oldMaxLength: 1000)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");
        }
    }
}
