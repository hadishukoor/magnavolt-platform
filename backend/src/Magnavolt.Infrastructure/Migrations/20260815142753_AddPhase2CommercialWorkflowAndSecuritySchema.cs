using System;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Magnavolt.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddPhase2CommercialWorkflowAndSecuritySchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_invoices_quotations_quotation_id",
                table: "invoices");

            migrationBuilder.AddColumn<long>(
                name: "staff_member_id",
                table: "users",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<long>(
                name: "user_id",
                table: "staff_members",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "service_type",
                table: "service_requests",
                type: "varchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Standard")
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<decimal>(
                name: "discount_amount",
                table: "quotations",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m);

            migrationBuilder.AddColumn<bool>(
                name: "is_vat_applied",
                table: "quotations",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<decimal>(
                name: "taxable_subtotal",
                table: "quotations",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m);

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

            migrationBuilder.AlterColumn<long>(
                name: "quotation_id",
                table: "invoices",
                type: "bigint",
                nullable: true,
                oldClrType: typeof(long),
                oldType: "bigint");

            migrationBuilder.AddColumn<decimal>(
                name: "discount_amount",
                table: "invoices",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m);

            migrationBuilder.AddColumn<DateTime>(
                name: "finalized_at",
                table: "invoices",
                type: "datetime",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "invoice_type",
                table: "invoices",
                type: "varchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Standard")
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<bool>(
                name: "is_vat_applied",
                table: "invoices",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<long>(
                name: "service_request_id",
                table: "invoices",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "taxable_subtotal",
                table: "invoices",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m);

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

            migrationBuilder.AddColumn<long>(
                name: "part_id",
                table: "invoice_items",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "default_vat_rate",
                table: "companies",
                type: "decimal(5,2)",
                precision: 5,
                scale: 2,
                nullable: false,
                defaultValue: 5.00m);

            migrationBuilder.AddColumn<bool>(
                name: "is_vat_enabled_default",
                table: "companies",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: true);

            migrationBuilder.CreateTable(
                name: "notifications",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    recipient_user_id = table.Column<long>(type: "bigint", nullable: false),
                    type = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    title = table.Column<string>(type: "varchar(200)", maxLength: 200, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    message = table.Column<string>(type: "varchar(500)", maxLength: 500, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    reference_type = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    reference_id = table.Column<long>(type: "bigint", nullable: false),
                    is_read = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    created_at = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    read_at = table.Column<DateTime>(type: "datetime(6)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_notifications", x => x.id);
                    table.ForeignKey(
                        name: "FK_notifications_users_recipient_user_id",
                        column: x => x.recipient_user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "push_subscriptions",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    user_id = table.Column<long>(type: "bigint", nullable: false),
                    endpoint = table.Column<string>(type: "varchar(1000)", maxLength: 1000, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    p256dh = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    auth = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    user_agent = table.Column<string>(type: "varchar(500)", maxLength: 500, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    created_at = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    updated_at = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_push_subscriptions", x => x.id);
                    table.ForeignKey(
                        name: "FK_push_subscriptions_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.InsertData(
                table: "SparePartsOrders",
                columns: new[] { "Id", "AdminNotes", "AmountReceived", "BalanceDue", "City", "CompanyId", "CompanyName", "CreatedAt", "CustomerEmail", "CustomerId", "CustomerName", "CustomerPhone", "DeliveryAddress", "DeliveryArea", "DeliveryNotes", "DiscountAmount", "OrderReference", "PaymentStatus", "Source", "Status", "Subtotal", "TotalAmount", "UpdatedAt" },
                values: new object[,]
                {
                    { 1L, null, 0.00m, 700.00m, "Dubai", 1L, "Grand Hyatt Dubai Laundry Operations", new DateTime(2026, 2, 10, 10, 5, 0, 0, DateTimeKind.Utc), "r.maktoum@grandhyattdubai.ae", 1L, "Rashid Al-Maktoum", "+971501234567", "Riyadh Street, Oud Metha", "Oud Metha", null, 0.00m, "PO-2026-0001", 1, "Public Website", 1, 700.00m, 700.00m, new DateTime(2026, 2, 10, 10, 5, 0, 0, DateTimeKind.Utc) },
                    { 2L, null, 0.00m, 1560.00m, "Dubai", 2L, "ABC Industrial Laundry LLC", new DateTime(2026, 2, 10, 8, 0, 0, 0, DateTimeKind.Utc), "j.smith@abc-laundry.ae", 2L, "Johnathan Smith", "+971509876543", "Jebel Ali Industrial Area 1", "Jebel Ali", null, 0.00m, "PO-2026-0002", 1, "Public Website", 2, 1560.00m, 1560.00m, new DateTime(2026, 2, 10, 9, 0, 0, 0, DateTimeKind.Utc) },
                    { 6L, null, 1450.00m, 0.00m, "Dubai", 1L, "Grand Hyatt Dubai Laundry Operations", new DateTime(2026, 2, 7, 10, 0, 0, 0, DateTimeKind.Utc), "r.maktoum@grandhyattdubai.ae", 1L, "Rashid Al-Maktoum", "+971501234567", "Riyadh Street, Oud Metha", "Oud Metha", null, 0.00m, "PO-2026-0006", 3, "Public Website", 6, 1450.00m, 1450.00m, new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "action", "created_at" },
                values: new object[] { "Public inquiry submitted SR-2026-0001 for ABC Industrial Laundry LLC", new DateTime(2026, 2, 10, 10, 10, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "action", "created_at", "entity_id" },
                values: new object[] { "Assigned Lead Service Engineer Ahmed Rahman to ticket SR-2026-0002", new DateTime(2026, 2, 10, 10, 30, 0, 0, DateTimeKind.Utc), 2L });

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 3L,
                columns: new[] { "action", "created_at", "entity_id" },
                values: new object[] { "Issued commercial quotation QT-2026-0002 for AED 4,500.00", new DateTime(2026, 2, 9, 14, 0, 0, 0, DateTimeKind.Utc), 2L });

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 4L,
                columns: new[] { "action", "created_at", "entity_id" },
                values: new object[] { "Client approved quotation QT-2026-0002; status set to Approved", new DateTime(2026, 2, 10, 5, 0, 0, 0, DateTimeKind.Utc), 2L });

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 5L,
                columns: new[] { "action", "created_at" },
                values: new object[] { "Generated billing invoice INV-2026-0001 for AED 4,500.00", new DateTime(2026, 2, 10, 6, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 6L,
                columns: new[] { "action", "created_at" },
                values: new object[] { "Partial payment of AED 2,000.00 received for INV-2026-0001", new DateTime(2026, 2, 10, 7, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.InsertData(
                table: "audit_logs",
                columns: new[] { "id", "action", "created_at", "entity_id", "entity_name", "performed_by_user_id" },
                values: new object[] { 7L, "Payment confirmed for invoice INV-2026-0002; status updated to Paid", new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), 2L, "Invoice", 1L });

            migrationBuilder.UpdateData(
                table: "companies",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "default_vat_rate", "is_vat_enabled_default", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 5.00m, true, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "companies",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "company_name", "created_at", "default_vat_rate", "is_vat_enabled_default", "updated_at" },
                values: new object[] { "ABC Industrial Laundry LLC", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 5.00m, true, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.InsertData(
                table: "companies",
                columns: new[] { "id", "address", "BankAccountName", "BankName", "city", "company_name", "ContactEmail", "ContactPhone", "created_at", "DefaultCurrency", "DefaultFooterText", "DefaultPaymentTerms", "default_vat_rate", "DefaultWarrantyDescription", "DefaultWarrantyDuration", "DefaultWarrantyUnit", "Iban", "InvoiceFooterText", "is_vat_enabled_default", "LogoUrl", "QuotationFooterText", "SwiftCode", "trade_license_number", "trn_number", "updated_at", "Website" },
                values: new object[,]
                {
                    { 3L, "Al Quoz Industrial Area 3, Dubai, UAE", "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)", "Dubai", "Dubai Manufacturing LLC", "info@magnavolt.ae", "+971 4 888 9900", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "AED", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE", "Net 30 Days", 5.00m, "Commercial warranty on OEM spare parts & workmanship", 90, "Days", "AE48 0260 0000 1234 5678 901", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Tax Invoice  |  P.O. Box 94821, Dubai, UAE", true, "assets/logo/primary/primary.png", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Quotation  |  P.O. Box 94821, Dubai, UAE", "CBDUAE2X", "CN-4482910", "100475869300003", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "www.magnavolt.ae" },
                    { 4L, "Industrial Area 11, Sharjah, UAE", "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)", "Sharjah", "Gulf Technical Services", "info@magnavolt.ae", "+971 4 888 9900", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "AED", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE", "Net 30 Days", 5.00m, "Commercial warranty on OEM spare parts & workmanship", 90, "Days", "AE48 0260 0000 1234 5678 901", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Tax Invoice  |  P.O. Box 94821, Dubai, UAE", true, "assets/logo/primary/primary.png", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Quotation  |  P.O. Box 94821, Dubai, UAE", "CBDUAE2X", "CN-8819203", "100566970400003", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "www.magnavolt.ae" },
                    { 5L, "Mussafah Industrial City, Abu Dhabi, UAE", "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)", "Abu Dhabi", "Emirates Food Processing LLC", "info@magnavolt.ae", "+971 4 888 9900", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "AED", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE", "Net 30 Days", 5.00m, "Commercial warranty on OEM spare parts & workmanship", 90, "Days", "AE48 0260 0000 1234 5678 901", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Tax Invoice  |  P.O. Box 94821, Dubai, UAE", true, "assets/logo/primary/primary.png", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Quotation  |  P.O. Box 94821, Dubai, UAE", "CBDUAE2X", "CN-3391024", "100657081500003", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "www.magnavolt.ae" }
                });

            migrationBuilder.UpdateData(
                table: "customers",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "customers",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "created_at", "email", "first_name", "last_name", "phone", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "j.smith@abc-laundry.ae", "Johnathan", "Smith", "+971509876543", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "equipment",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "equipment",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "brand", "created_at", "equipment_type", "location_notes", "model", "serial_number", "updated_at" },
                values: new object[] { "Boch", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Industrial Laundry Boiler", "Boiler Room North", "BLR-500", "BCH-2023-44102", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.InsertData(
                table: "notifications",
                columns: new[] { "id", "created_at", "is_read", "message", "read_at", "recipient_user_id", "reference_id", "reference_type", "title", "type" },
                values: new object[,]
                {
                    { 1L, new DateTime(2026, 2, 10, 10, 10, 0, 0, DateTimeKind.Utc), false, "SR-2026-0001 — ABC Industrial Laundry LLC", null, 1L, 1L, "ServiceRequest", "NEW SERVICE REQUEST", "NewServiceRequest" },
                    { 2L, new DateTime(2026, 2, 10, 10, 20, 0, 0, DateTimeKind.Utc), false, "SR-2026-0002 — Grand Hyatt Dubai Laundry Operations", null, 1L, 2L, "ServiceRequest", "NEW SERVICE REQUEST", "NewServiceRequest" },
                    { 3L, new DateTime(2026, 2, 10, 10, 5, 0, 0, DateTimeKind.Utc), false, "PO-2026-0001 — Grand Hyatt Dubai Laundry Operations", null, 1L, 1L, "SparePartsOrder", "NEW SPARE PARTS ORDER", "NewSparePartsOrder" },
                    { 4L, new DateTime(2026, 2, 10, 8, 0, 0, 0, DateTimeKind.Utc), true, "PO-2026-0002 — ABC Industrial Laundry LLC", new DateTime(2026, 2, 10, 9, 0, 0, 0, DateTimeKind.Utc), 1L, 2L, "SparePartsOrder", "NEW SPARE PARTS ORDER", "NewSparePartsOrder" }
                });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 3L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 4L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 5L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 6L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 7L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 8L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 9L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 10L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 11L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 12L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 13L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 14L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 15L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "closed_at", "created_at", "customer_id", "equipment_id", "preferred_visit_date", "priority", "problem_description", "service_type", "status", "updated_at" },
                values: new object[] { null, new DateTime(2026, 2, 10, 10, 10, 0, 0, DateTimeKind.Utc), 2L, 2L, new DateTime(2026, 2, 12, 10, 0, 0, 0, DateTimeKind.Utc), "Normal", "Steam valve actuator showing intermittent pressure drop during peak cycle.", "Standard", "PendingReview", new DateTime(2026, 2, 10, 10, 10, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "assigned_staff_member_id", "created_at", "preferred_visit_date", "priority", "problem_description", "service_type", "updated_at" },
                values: new object[] { 1L, new DateTime(2026, 2, 10, 10, 20, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 11, 10, 0, 0, 0, DateTimeKind.Utc), "High", "Electrolux washer drum motor emitting high-pitch friction noise on spin cycle.", "Standard", new DateTime(2026, 2, 10, 10, 30, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.InsertData(
                table: "service_requests",
                columns: new[] { "id", "assigned_staff_member_id", "closed_at", "created_at", "customer_id", "diagnosed_at", "diagnostic_findings", "equipment_id", "estimated_labor_hours", "preferred_visit_date", "priority", "problem_description", "recommended_scope", "reference_code", "service_type", "status", "updated_at" },
                values: new object[,]
                {
                    { 6L, 1L, new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 7, 10, 0, 0, 0, DateTimeKind.Utc), 1L, new DateTime(2026, 2, 7, 13, 0, 0, 0, DateTimeKind.Utc), "Shaft seal severely cracked causing water leak.", 1L, 4.50m, new DateTime(2026, 2, 7, 10, 0, 0, 0, DateTimeKind.Utc), "High", "Washer main drum shaft seal replacement and water valve overhaul.", "Replace main shaft seal, replace solenoid valve, full spin test.", "SR-2026-0006", "Standard", "Completed", new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 7L, null, null, new DateTime(2026, 2, 6, 10, 0, 0, 0, DateTimeKind.Utc), 2L, null, null, 2L, null, new DateTime(2026, 2, 6, 10, 0, 0, 0, DateTimeKind.Utc), "Normal", "Routine inspection request put on hold pending customer facility expansion.", null, "SR-2026-0007", "Standard", "OnHold", new DateTime(2026, 2, 6, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.UpdateData(
                table: "staff_members",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "expertise", "remarks", "staff_name", "updated_at", "user_id" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Senior Technician — Steam Systems", "Electrolux & Girbau Certified Lead Steam Specialist", "Ahmed Rahman", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), null });

            migrationBuilder.UpdateData(
                table: "staff_members",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "created_at", "expertise", "remarks", "staff_name", "updated_at", "user_id" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Electrical Technician — Motors & Drives", "Siemens & ABB Motors Specialist", "Mohammed Saif", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), null });

            migrationBuilder.UpdateData(
                table: "staff_members",
                keyColumn: "id",
                keyValue: 3L,
                columns: new[] { "created_at", "expertise", "remarks", "staff_name", "updated_at", "user_id" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Mechanical Technician — Pumps & Machinery", "Grundfos & Industrial Hydraulics Specialist", "Faisal Khan", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), null });

            migrationBuilder.UpdateData(
                table: "users",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "staff_member_id", "updated_at" },
                values: new object[] { new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), null, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.InsertData(
                table: "users",
                columns: new[] { "id", "created_at", "email", "is_active", "password_hash", "role", "staff_member_id", "updated_at", "username" },
                values: new object[,]
                {
                    { 2L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "ahmed.rahman@magnavolt.ae", true, "$2a$11$cgKP7K7iU0KlzzHjMcJbSePIwFTJD1b03rLdTPX6PMdtye1ETqM8m", "Technician", 1L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "tech.ahmed" },
                    { 3L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "mohammed.saif@magnavolt.ae", true, "$2a$11$cgKP7K7iU0KlzzHjMcJbSePIwFTJD1b03rLdTPX6PMdtye1ETqM8m", "Technician", 2L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "tech.saif" }
                });

            migrationBuilder.InsertData(
                table: "SparePartsOrderItems",
                columns: new[] { "Id", "LineTotal", "PartId", "PartName", "PartNumber", "Quantity", "SparePartsOrderId", "TechnicalSpecifications", "UnitPrice" },
                values: new object[,]
                {
                    { 1L, 700.00m, 1L, "Electrolux Washer Door Seal Gasket 28kg", "PRT-ELX-001", 2, 1L, null, 350.00m },
                    { 2L, 1560.00m, 2L, "Electrolux Drain Valve Assembly 3 Inch", "PRT-ELX-002", 2, 2L, null, 780.00m },
                    { 6L, 1450.00m, 9L, "Lavamac Heavy Duty Bearing Kit & Shaft Seal", "PRT-LAV-009", 1, 6L, null, 1450.00m }
                });

            migrationBuilder.InsertData(
                table: "SparePartsOrderPayments",
                columns: new[] { "Id", "Amount", "CreatedAt", "Notes", "PaymentDate", "PaymentMethod", "PaymentReference", "SparePartsOrderId" },
                values: new object[] { 4L, 1450.00m, new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), "Cash received upon delivery at site.", new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), "Cash on Delivery", "COD-2026-110", 6L });

            migrationBuilder.InsertData(
                table: "customers",
                columns: new[] { "id", "company_id", "created_at", "email", "first_name", "last_name", "phone", "updated_at" },
                values: new object[,]
                {
                    { 3L, 3L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "m.hassan@dubaimanufacturing.ae", "Mohammed", "Al-Hassan", "+971554321098", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 4L, 4L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "ahmed@gulftech.ae", "Ahmed", "Mansoor", "+971526543210", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 5L, 5L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "faisal@emiratesfood.ae", "Faisal", "Al-Zahrani", "+971503210987", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "equipment",
                columns: new[] { "id", "brand", "company_id", "created_at", "equipment_type", "location_notes", "model", "serial_number", "updated_at" },
                values: new object[,]
                {
                    { 3L, "Siemens", 3L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Drive Motor Assembly", "Production Line 2 Motor Housing", "1LE1001", "SIE-2025-99214", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 4L, "Grundfos", 4L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Centrifugal Pump", "Primary Cooling Loop", "CR-45", "GRN-2024-77301", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 5L, "ABB", 5L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Frequency Drive System", "Main Processing Plant Panel 3", "ACS-580", "ABB-2025-33419", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "equipment_service_history",
                columns: new[] { "id", "equipment_id", "performed_by_user_id", "service_request_id", "visit_date", "work_summary" },
                values: new object[] { 1L, 1L, 1L, 6L, new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), "Completed Electrolux washer main drum shaft seal replacement and water valve overhaul. Machine tested on 1400 RPM spin cycle with 0 vibration." });

            migrationBuilder.InsertData(
                table: "quotations",
                columns: new[] { "id", "ApprovedByStaffId", "created_at", "currency_code", "grand_total", "Notes", "parent_quotation_id", "PaymentTerms", "PreparedByStaffId", "quotation_number", "ReviewedByStaffId", "ScopeSummary", "service_request_id", "status", "subtotal", "updated_at", "ValidUntil", "vat_rate", "WarrantyDescription", "WarrantyDuration", "WarrantyUnit" },
                values: new object[] { 3L, 1L, new DateTime(2026, 2, 7, 15, 0, 0, 0, DateTimeKind.Utc), "AED", 3200.00m, null, null, "Net 30 Days", 1L, "QT-2026-0003", null, "Electrolux Washer Main Drum Shaft Seal Replacement & Water Valve Overhaul", 6L, "Approved", 3200.00m, new DateTime(2026, 2, 8, 6, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 3, 12, 10, 0, 0, 0, DateTimeKind.Utc), 5.00m, "Warranty on Electrolux shaft seal & valve rebuild", 90, "Days" });

            migrationBuilder.InsertData(
                table: "SparePartsOrders",
                columns: new[] { "Id", "AdminNotes", "AmountReceived", "BalanceDue", "City", "CompanyId", "CompanyName", "CreatedAt", "CustomerEmail", "CustomerId", "CustomerName", "CustomerPhone", "DeliveryAddress", "DeliveryArea", "DeliveryNotes", "DiscountAmount", "OrderReference", "PaymentStatus", "Source", "Status", "Subtotal", "TotalAmount", "UpdatedAt" },
                values: new object[,]
                {
                    { 3L, null, 1000.00m, 1450.00m, "Dubai", 3L, "Dubai Manufacturing LLC", new DateTime(2026, 2, 10, 5, 0, 0, 0, DateTimeKind.Utc), "m.hassan@dubaimanufacturing.ae", 3L, "Mohammed Al-Hassan", "+971554321098", "Al Quoz Industrial Area 3", "Al Quoz", null, 0.00m, "PO-2026-0003", 2, "Public Website", 3, 2450.00m, 2450.00m, new DateTime(2026, 2, 10, 7, 0, 0, 0, DateTimeKind.Utc) },
                    { 4L, null, 1850.00m, 0.00m, "Sharjah", 4L, "Gulf Technical Services", new DateTime(2026, 2, 9, 10, 0, 0, 0, DateTimeKind.Utc), "ahmed@gulftech.ae", 4L, "Ahmed Mansoor", "+971526543210", "Industrial Area 11", "Industrial Area", null, 0.00m, "PO-2026-0004", 3, "Public Website", 4, 1850.00m, 1850.00m, new DateTime(2026, 2, 10, 6, 0, 0, 0, DateTimeKind.Utc) },
                    { 5L, null, 3200.00m, 0.00m, "Abu Dhabi", 5L, "Emirates Food Processing LLC", new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), "faisal@emiratesfood.ae", 5L, "Faisal Al-Zahrani", "+971503210987", "Mussafah Industrial City", "Mussafah", null, 0.00m, "PO-2026-0005", 3, "Public Website", 5, 3200.00m, 3200.00m, new DateTime(2026, 2, 9, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "invoices",
                columns: new[] { "id", "amount_paid", "ApprovedByStaffId", "created_at", "currency_code", "DueDate", "finalized_at", "grand_total", "HasBankOverride", "invoice_number", "invoice_type", "issued_at", "Notes", "OverrideBankAccountName", "OverrideBankName", "OverrideIban", "OverrideSwiftCode", "payment_terms", "PreparedByStaffId", "quotation_id", "ReviewedByStaffId", "ScopeSummary", "service_request_id", "status", "subtotal", "vat_rate", "WarrantyDescription", "WarrantyDuration", "WarrantyUnit" },
                values: new object[] { 2L, 3200.00m, 1L, new DateTime(2026, 2, 8, 7, 0, 0, 0, DateTimeKind.Utc), "AED", new DateTime(2026, 3, 10, 10, 0, 0, 0, DateTimeKind.Utc), null, 3200.00m, false, "INV-2026-0002", "Standard", new DateTime(2026, 2, 8, 7, 0, 0, 0, DateTimeKind.Utc), null, null, null, null, null, "Net 30 Days", 1L, 3L, null, "Electrolux Washer Main Drum Shaft Seal Replacement & Water Valve Overhaul", null, "Paid", 3200.00m, 5.00m, "Warranty on Electrolux shaft seal & valve rebuild", 90, "Days" });

            migrationBuilder.InsertData(
                table: "quotation_items",
                columns: new[] { "id", "item_description", "part_id", "quantity", "quotation_id", "total_price", "unit_price" },
                values: new object[,]
                {
                    { 5L, "Electrolux Heavy Duty Shaft Seal & Bearing Housing Set", null, 1, 3L, 2200.00m, 2200.00m },
                    { 6L, "Washer Overhaul & High-Speed Spin Testing Labor", null, 1, 3L, 1000.00m, 1000.00m }
                });

            migrationBuilder.InsertData(
                table: "service_requests",
                columns: new[] { "id", "assigned_staff_member_id", "closed_at", "created_at", "customer_id", "diagnosed_at", "diagnostic_findings", "equipment_id", "estimated_labor_hours", "preferred_visit_date", "priority", "problem_description", "recommended_scope", "reference_code", "service_type", "status", "updated_at" },
                values: new object[,]
                {
                    { 3L, 2L, null, new DateTime(2026, 2, 10, 4, 0, 0, 0, DateTimeKind.Utc), 3L, new DateTime(2026, 2, 10, 9, 0, 0, 0, DateTimeKind.Utc), "Drive motor shaft bearing shows excessive wear and abnormal vibration.", 3L, 4.00m, new DateTime(2026, 2, 10, 5, 0, 0, 0, DateTimeKind.Utc), "High", "Drive motor shaft bearing shows excessive wear and abnormal vibration under load.", "Replace motor drive bearing, inspect coupling alignment, and recalibrate frequency drive.", "SR-2026-0003", "Standard", "Quoted", new DateTime(2026, 2, 10, 9, 0, 0, 0, DateTimeKind.Utc) },
                    { 4L, 3L, null, new DateTime(2026, 2, 9, 20, 0, 0, 0, DateTimeKind.Utc), 4L, new DateTime(2026, 2, 10, 2, 0, 0, 0, DateTimeKind.Utc), "Pump mechanical seal degraded due to thermal cycling.", 4L, 3.50m, new DateTime(2026, 2, 9, 22, 0, 0, 0, DateTimeKind.Utc), "Normal", "Centrifugal pump mechanical seal leaking cooling fluid.", "Replace mechanical seal kit, flush pump casing, and test pressure.", "SR-2026-0004", "Standard", "Quoted", new DateTime(2026, 2, 10, 2, 0, 0, 0, DateTimeKind.Utc) },
                    { 5L, 2L, null, new DateTime(2026, 2, 9, 10, 0, 0, 0, DateTimeKind.Utc), 5L, new DateTime(2026, 2, 9, 12, 0, 0, 0, DateTimeKind.Utc), "VFD power module phase imbalance causing breaker trip.", 5L, 5.00m, new DateTime(2026, 2, 9, 10, 0, 0, 0, DateTimeKind.Utc), "Emergency", "Frequency drive tripping main breaker under heavy conveyor load.", "Replace ABB frequency drive module and recalibrate system.", "SR-2026-0005", "Standard", "InProgress", new DateTime(2026, 2, 10, 8, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "SparePartsOrderItems",
                columns: new[] { "Id", "LineTotal", "PartId", "PartName", "PartNumber", "Quantity", "SparePartsOrderId", "TechnicalSpecifications", "UnitPrice" },
                values: new object[,]
                {
                    { 3L, 2450.00m, 3L, "Electrolux Inverter Motor Control Board 5.5kW", "PRT-ELX-003", 1, 3L, null, 2450.00m },
                    { 4L, 1850.00m, 5L, "Girbau Industrial Ironer Heating Element 12kW", "PRT-GRB-005", 1, 4L, null, 1850.00m },
                    { 5L, 3200.00m, 8L, "Lapauw Ironer Nomex Padding Felt Roller Wrap", "PRT-LAP-008", 1, 5L, null, 3200.00m }
                });

            migrationBuilder.InsertData(
                table: "SparePartsOrderPayments",
                columns: new[] { "Id", "Amount", "CreatedAt", "Notes", "PaymentDate", "PaymentMethod", "PaymentReference", "SparePartsOrderId" },
                values: new object[,]
                {
                    { 1L, 1000.00m, new DateTime(2026, 2, 10, 7, 0, 0, 0, DateTimeKind.Utc), "Advance partial online card payment.", new DateTime(2026, 2, 10, 7, 0, 0, 0, DateTimeKind.Utc), "Credit Card", "CC-99201", 3L },
                    { 2L, 1850.00m, new DateTime(2026, 2, 10, 6, 0, 0, 0, DateTimeKind.Utc), "Full payment confirmed via bank transfer.", new DateTime(2026, 2, 10, 6, 0, 0, 0, DateTimeKind.Utc), "Bank Transfer", "FT-2026-7731", 4L },
                    { 3L, 3200.00m, new DateTime(2026, 2, 9, 10, 0, 0, 0, DateTimeKind.Utc), "Full invoice payment settled.", new DateTime(2026, 2, 9, 10, 0, 0, 0, DateTimeKind.Utc), "Bank Transfer", "FT-2026-6620", 5L }
                });

            migrationBuilder.InsertData(
                table: "invoice_items",
                columns: new[] { "id", "invoice_id", "item_description", "part_id", "quantity", "total_price", "unit_price" },
                values: new object[,]
                {
                    { 3L, 2L, "Electrolux Heavy Duty Shaft Seal & Bearing Housing Set", null, 1, 2200.00m, 2200.00m },
                    { 4L, 2L, "Washer Overhaul & High-Speed Spin Testing Labor", null, 1, 1000.00m, 1000.00m }
                });

            migrationBuilder.InsertData(
                table: "invoice_payments",
                columns: new[] { "id", "amount", "created_at", "invoice_id", "notes", "payment_date", "payment_method", "payment_reference" },
                values: new object[,]
                {
                    { 2L, 1500.00m, new DateTime(2026, 2, 8, 9, 0, 0, 0, DateTimeKind.Utc), 2L, "Part payment received via Mashreq Bank.", new DateTime(2026, 2, 8, 9, 0, 0, 0, DateTimeKind.Utc), "Bank Transfer", "FT-2026-8812" },
                    { 3L, 1700.00m, new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), 2L, "Final clearance cheque payment confirmed.", new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), "Corporate Cheque", "CHQ-001928" }
                });

            migrationBuilder.InsertData(
                table: "quotations",
                columns: new[] { "id", "ApprovedByStaffId", "created_at", "currency_code", "grand_total", "Notes", "parent_quotation_id", "PaymentTerms", "PreparedByStaffId", "quotation_number", "ReviewedByStaffId", "ScopeSummary", "service_request_id", "status", "subtotal", "updated_at", "ValidUntil", "vat_rate", "WarrantyDescription", "WarrantyDuration", "WarrantyUnit" },
                values: new object[,]
                {
                    { 1L, null, new DateTime(2026, 2, 10, 4, 0, 0, 0, DateTimeKind.Utc), "AED", 1800.00m, null, null, "Net 30 Days", 3L, "QT-2026-0001", null, "Centrifugal Pump Mechanical Seal Kit & Pressure Testing", 4L, "Sent", 1800.00m, new DateTime(2026, 2, 10, 4, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 3, 12, 10, 0, 0, 0, DateTimeKind.Utc), 5.00m, "Commercial warranty on Grundfos pump parts & labor", 90, "Days" },
                    { 2L, 1L, new DateTime(2026, 2, 9, 14, 0, 0, 0, DateTimeKind.Utc), "AED", 4500.00m, null, null, "Net 30 Days", 2L, "QT-2026-0002", null, "Emergency Frequency Drive System Overhaul & Recalibration", 5L, "Approved", 4500.00m, new DateTime(2026, 2, 10, 5, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 3, 12, 10, 0, 0, 0, DateTimeKind.Utc), 5.00m, "Full warranty on ABB VFD module & installation", 90, "Days" }
                });

            migrationBuilder.InsertData(
                table: "invoices",
                columns: new[] { "id", "amount_paid", "ApprovedByStaffId", "balance_due", "created_at", "currency_code", "DueDate", "finalized_at", "grand_total", "HasBankOverride", "invoice_number", "invoice_type", "issued_at", "Notes", "OverrideBankAccountName", "OverrideBankName", "OverrideIban", "OverrideSwiftCode", "payment_terms", "PreparedByStaffId", "quotation_id", "ReviewedByStaffId", "ScopeSummary", "service_request_id", "status", "subtotal", "vat_rate", "WarrantyDescription", "WarrantyDuration", "WarrantyUnit" },
                values: new object[] { 1L, 2000.00m, 1L, 2500.00m, new DateTime(2026, 2, 10, 6, 0, 0, 0, DateTimeKind.Utc), "AED", new DateTime(2026, 3, 8, 10, 0, 0, 0, DateTimeKind.Utc), null, 4500.00m, false, "INV-2026-0001", "Standard", new DateTime(2026, 2, 10, 6, 0, 0, 0, DateTimeKind.Utc), null, null, null, null, null, "Net 30 Days", 2L, 2L, null, "Emergency Frequency Drive System Overhaul & Recalibration", null, "PartiallyPaid", 4500.00m, 5.00m, "Full warranty on ABB VFD module & installation", 90, "Days" });

            migrationBuilder.InsertData(
                table: "quotation_items",
                columns: new[] { "id", "item_description", "part_id", "quantity", "quotation_id", "total_price", "unit_price" },
                values: new object[,]
                {
                    { 1L, "Grundfos Centrifugal Pump Mechanical Seal Kit", null, 1, 1L, 1200.00m, 1200.00m },
                    { 2L, "Technician Service Labor & Pressure Testing", null, 1, 1L, 600.00m, 600.00m },
                    { 3L, "ABB Inverter Frequency Drive Power Module 5.5kW", null, 1, 2L, 3500.00m, 3500.00m },
                    { 4L, "Emergency System Recalibration & Diagnostics Labor", null, 1, 2L, 1000.00m, 1000.00m }
                });

            migrationBuilder.InsertData(
                table: "invoice_items",
                columns: new[] { "id", "invoice_id", "item_description", "part_id", "quantity", "total_price", "unit_price" },
                values: new object[,]
                {
                    { 1L, 1L, "ABB Inverter Frequency Drive Power Module 5.5kW", null, 1, 3500.00m, 3500.00m },
                    { 2L, 1L, "Emergency System Recalibration & Diagnostics Labor", null, 1, 1000.00m, 1000.00m }
                });

            migrationBuilder.InsertData(
                table: "invoice_payments",
                columns: new[] { "id", "amount", "created_at", "invoice_id", "notes", "payment_date", "payment_method", "payment_reference" },
                values: new object[] { 1L, 2000.00m, new DateTime(2026, 2, 10, 7, 0, 0, 0, DateTimeKind.Utc), 1L, "Advance deposit payment received via Emirates NBD transfer.", new DateTime(2026, 2, 10, 7, 0, 0, 0, DateTimeKind.Utc), "Bank Transfer", "FT-2026-9921" });

            migrationBuilder.CreateIndex(
                name: "IX_users_staff_member_id",
                table: "users",
                column: "staff_member_id");

            migrationBuilder.CreateIndex(
                name: "IX_staff_members_user_id",
                table: "staff_members",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_invoices_service_request_id",
                table: "invoices",
                column: "service_request_id");

            migrationBuilder.CreateIndex(
                name: "IX_invoice_items_part_id",
                table: "invoice_items",
                column: "part_id");

            migrationBuilder.CreateIndex(
                name: "IX_notifications_recipient_user_id_is_read",
                table: "notifications",
                columns: new[] { "recipient_user_id", "is_read" });

            migrationBuilder.CreateIndex(
                name: "IX_notifications_reference_type_reference_id",
                table: "notifications",
                columns: new[] { "reference_type", "reference_id" });

            migrationBuilder.CreateIndex(
                name: "IX_push_subscriptions_user_id",
                table: "push_subscriptions",
                column: "user_id");

            migrationBuilder.AddForeignKey(
                name: "FK_invoice_items_parts_part_id",
                table: "invoice_items",
                column: "part_id",
                principalTable: "parts",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_invoices_quotations_quotation_id",
                table: "invoices",
                column: "quotation_id",
                principalTable: "quotations",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_invoices_service_requests_service_request_id",
                table: "invoices",
                column: "service_request_id",
                principalTable: "service_requests",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_staff_members_users_user_id",
                table: "staff_members",
                column: "user_id",
                principalTable: "users",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_users_staff_members_staff_member_id",
                table: "users",
                column: "staff_member_id",
                principalTable: "staff_members",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_invoice_items_parts_part_id",
                table: "invoice_items");

            migrationBuilder.DropForeignKey(
                name: "FK_invoices_quotations_quotation_id",
                table: "invoices");

            migrationBuilder.DropForeignKey(
                name: "FK_invoices_service_requests_service_request_id",
                table: "invoices");

            migrationBuilder.DropForeignKey(
                name: "FK_staff_members_users_user_id",
                table: "staff_members");

            migrationBuilder.DropForeignKey(
                name: "FK_users_staff_members_staff_member_id",
                table: "users");

            migrationBuilder.DropTable(
                name: "notifications");

            migrationBuilder.DropTable(
                name: "push_subscriptions");

            migrationBuilder.DropIndex(
                name: "IX_users_staff_member_id",
                table: "users");

            migrationBuilder.DropIndex(
                name: "IX_staff_members_user_id",
                table: "staff_members");

            migrationBuilder.DropIndex(
                name: "IX_invoices_service_request_id",
                table: "invoices");

            migrationBuilder.DropIndex(
                name: "IX_invoice_items_part_id",
                table: "invoice_items");

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 5L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 6L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrderPayments",
                keyColumn: "Id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrderPayments",
                keyColumn: "Id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrderPayments",
                keyColumn: "Id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrderPayments",
                keyColumn: "Id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 7L);

            migrationBuilder.DeleteData(
                table: "equipment_service_history",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "invoice_items",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "invoice_items",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "invoice_items",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "invoice_items",
                keyColumn: "id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "invoice_payments",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "invoice_payments",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "invoice_payments",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "quotation_items",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "quotation_items",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "quotation_items",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "quotation_items",
                keyColumn: "id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "quotation_items",
                keyColumn: "id",
                keyValue: 5L);

            migrationBuilder.DeleteData(
                table: "quotation_items",
                keyColumn: "id",
                keyValue: 6L);

            migrationBuilder.DeleteData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 7L);

            migrationBuilder.DeleteData(
                table: "users",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "users",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 5L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 6L);

            migrationBuilder.DeleteData(
                table: "equipment",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "invoices",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "invoices",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "quotations",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "customers",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "quotations",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "quotations",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "companies",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "customers",
                keyColumn: "id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "equipment",
                keyColumn: "id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 5L);

            migrationBuilder.DeleteData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 6L);

            migrationBuilder.DeleteData(
                table: "companies",
                keyColumn: "id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "customers",
                keyColumn: "id",
                keyValue: 5L);

            migrationBuilder.DeleteData(
                table: "equipment",
                keyColumn: "id",
                keyValue: 5L);

            migrationBuilder.DeleteData(
                table: "companies",
                keyColumn: "id",
                keyValue: 5L);

            migrationBuilder.DropColumn(
                name: "staff_member_id",
                table: "users");

            migrationBuilder.DropColumn(
                name: "user_id",
                table: "staff_members");

            migrationBuilder.DropColumn(
                name: "service_type",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "discount_amount",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "is_vat_applied",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "taxable_subtotal",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "vat_amount",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "vat_rate",
                table: "quotations");

            migrationBuilder.DropColumn(
                name: "discount_amount",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "finalized_at",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "invoice_type",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "is_vat_applied",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "service_request_id",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "taxable_subtotal",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "vat_amount",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "vat_rate",
                table: "invoices");

            migrationBuilder.DropColumn(
                name: "part_id",
                table: "invoice_items");

            migrationBuilder.DropColumn(
                name: "default_vat_rate",
                table: "companies");

            migrationBuilder.DropColumn(
                name: "is_vat_enabled_default",
                table: "companies");

            migrationBuilder.AlterColumn<long>(
                name: "quotation_id",
                table: "invoices",
                type: "bigint",
                nullable: false,
                defaultValue: 0L,
                oldClrType: typeof(long),
                oldType: "bigint",
                oldNullable: true);

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "action", "created_at" },
                values: new object[] { "Created emergency service request SR-2026-0001 for Electrolux Washer Extractor bearing inspection", new DateTime(2026, 1, 5, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "action", "created_at", "entity_id" },
                values: new object[] { "Assigned Lead Service Engineer Tariq Al-Mansoori to ticket SR-2026-0001", new DateTime(2026, 1, 5, 11, 30, 0, 0, DateTimeKind.Utc), 1L });

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 3L,
                columns: new[] { "action", "created_at", "entity_id" },
                values: new object[] { "Issued commercial quotation QT-2026-0001 (Rev 1) for AED 1,850.00", new DateTime(2026, 1, 6, 14, 15, 0, 0, DateTimeKind.Utc), 1L });

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 4L,
                columns: new[] { "action", "created_at", "entity_id" },
                values: new object[] { "Client approved quotation QT-2026-0001; status set to Approved", new DateTime(2026, 1, 8, 9, 45, 0, 0, DateTimeKind.Utc), 1L });

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 5L,
                columns: new[] { "action", "created_at" },
                values: new object[] { "Generated immutable billing snapshot invoice INV-2026-0001 for AED 1,850.00", new DateTime(2026, 1, 8, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "audit_logs",
                keyColumn: "id",
                keyValue: 6L,
                columns: new[] { "action", "created_at" },
                values: new object[] { "Payment confirmed for invoice INV-2026-0001; payment status updated to Paid", new DateTime(2026, 1, 12, 16, 30, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "companies",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "companies",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "company_name", "created_at", "updated_at" },
                values: new object[] { "Emirates Linen Services LLC", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "customers",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "customers",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "created_at", "email", "first_name", "last_name", "phone", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "tariq.m@emirateslinen.ae", "Tariq", "Mansoor", "+971559876543", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "equipment",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "equipment",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "brand", "created_at", "equipment_type", "location_notes", "model", "serial_number", "updated_at" },
                values: new object[] { "Girbau", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Flatwork Ironer 3.2M", "Finishing Floor - Line A", "PB-3221", "GRB-2023-11029", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 3L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 4L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 5L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 6L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 7L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 8L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 9L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 10L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 11L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 12L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 13L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 14L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "parts",
                keyColumn: "id",
                keyValue: 15L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "closed_at", "created_at", "customer_id", "equipment_id", "preferred_visit_date", "priority", "problem_description", "status", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 12, 16, 30, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 5, 10, 0, 0, 0, DateTimeKind.Utc), 1L, 1L, new DateTime(2026, 1, 10, 9, 0, 0, 0, DateTimeKind.Utc), "High", "Electrolux washer door seal leaking water heavily during main wash cycle.", "Completed", new DateTime(2026, 1, 12, 16, 30, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "assigned_staff_member_id", "created_at", "preferred_visit_date", "priority", "problem_description", "updated_at" },
                values: new object[] { null, new DateTime(2026, 1, 28, 14, 15, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 1, 11, 0, 0, 0, DateTimeKind.Utc), "Emergency", "Main drum motor tripping circuit breaker on high-speed spin cycle.", new DateTime(2026, 1, 28, 14, 15, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "staff_members",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "expertise", "remarks", "staff_name", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Lead Engineering Specialist", "Electrolux & Girbau Certified Lead Engineer", "Tariq Al-Mansoori", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "staff_members",
                keyColumn: "id",
                keyValue: 2L,
                columns: new[] { "created_at", "expertise", "remarks", "staff_name", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Senior Laundry Systems Specialist", "Washer-Extractor & Drive Systems Engineer", "Ahmed Hassan", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "staff_members",
                keyColumn: "id",
                keyValue: 3L,
                columns: new[] { "created_at", "expertise", "remarks", "staff_name", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Steam & Ironer Controls Specialist", "Flatwork Ironers & Boiler Controls Specialist", "Rashid Khan", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.UpdateData(
                table: "users",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "created_at", "updated_at" },
                values: new object[] { new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.AddForeignKey(
                name: "FK_invoices_quotations_quotation_id",
                table: "invoices",
                column: "quotation_id",
                principalTable: "quotations",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
