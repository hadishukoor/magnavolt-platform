using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Magnavolt.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddPhoneServiceRequestIntakeSnapshotFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_service_requests_customers_customer_id",
                table: "service_requests");

            migrationBuilder.DropForeignKey(
                name: "FK_SparePartsOrderItems_SparePartsOrders_SparePartsOrderId",
                table: "SparePartsOrderItems");

            migrationBuilder.DropForeignKey(
                name: "FK_SparePartsOrderItems_parts_PartId",
                table: "SparePartsOrderItems");

            migrationBuilder.DropForeignKey(
                name: "FK_SparePartsOrderPayments_SparePartsOrders_SparePartsOrderId",
                table: "SparePartsOrderPayments");

            migrationBuilder.DropForeignKey(
                name: "FK_SparePartsOrders_companies_CompanyId",
                table: "SparePartsOrders");

            migrationBuilder.DropForeignKey(
                name: "FK_SparePartsOrders_customers_CustomerId",
                table: "SparePartsOrders");

            migrationBuilder.DropPrimaryKey(
                name: "PK_SparePartsOrders",
                table: "SparePartsOrders");

            migrationBuilder.DropPrimaryKey(
                name: "PK_SparePartsOrderPayments",
                table: "SparePartsOrderPayments");

            migrationBuilder.DropPrimaryKey(
                name: "PK_SparePartsOrderItems",
                table: "SparePartsOrderItems");

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 1L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 2L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 3L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 4L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 5L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrderItems",
                keyColumn: "Id",
                keyValue: 6L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrderPayments",
                keyColumn: "Id",
                keyValue: 1L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrderPayments",
                keyColumn: "Id",
                keyValue: 2L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrderPayments",
                keyColumn: "Id",
                keyValue: 3L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrderPayments",
                keyColumn: "Id",
                keyValue: 4L,
                keyColumnType: "bigint");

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
                table: "notifications",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "notifications",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "notifications",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "notifications",
                keyColumn: "id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 6L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 7L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 10L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 11L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 12L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 13L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 14L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 15L);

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
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "service_requests",
                keyColumn: "id",
                keyValue: 7L);

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 1L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 2L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 3L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 4L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 5L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "SparePartsOrders",
                keyColumn: "Id",
                keyValue: 6L,
                keyColumnType: "bigint");

            migrationBuilder.DeleteData(
                table: "equipment",
                keyColumn: "id",
                keyValue: 2L);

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
                table: "parts",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 3L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 5L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 8L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 9L);

            migrationBuilder.DeleteData(
                table: "quotations",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "customers",
                keyColumn: "id",
                keyValue: 2L);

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
                keyValue: 2L);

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
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "customers",
                keyColumn: "id",
                keyValue: 5L);

            migrationBuilder.DeleteData(
                table: "equipment",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "equipment",
                keyColumn: "id",
                keyValue: 5L);

            migrationBuilder.DeleteData(
                table: "companies",
                keyColumn: "id",
                keyValue: 5L);

            migrationBuilder.RenameTable(
                name: "SparePartsOrders",
                newName: "spare_parts_orders");

            migrationBuilder.RenameTable(
                name: "SparePartsOrderPayments",
                newName: "spare_parts_order_payments");

            migrationBuilder.RenameTable(
                name: "SparePartsOrderItems",
                newName: "spare_parts_order_items");

            migrationBuilder.RenameColumn(
                name: "Subtotal",
                table: "spare_parts_orders",
                newName: "subtotal");

            migrationBuilder.RenameColumn(
                name: "Status",
                table: "spare_parts_orders",
                newName: "status");

            migrationBuilder.RenameColumn(
                name: "Source",
                table: "spare_parts_orders",
                newName: "source");

            migrationBuilder.RenameColumn(
                name: "City",
                table: "spare_parts_orders",
                newName: "city");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "spare_parts_orders",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "UpdatedAt",
                table: "spare_parts_orders",
                newName: "updated_at");

            migrationBuilder.RenameColumn(
                name: "TotalAmount",
                table: "spare_parts_orders",
                newName: "total_amount");

            migrationBuilder.RenameColumn(
                name: "PaymentStatus",
                table: "spare_parts_orders",
                newName: "payment_status");

            migrationBuilder.RenameColumn(
                name: "OrderReference",
                table: "spare_parts_orders",
                newName: "order_reference");

            migrationBuilder.RenameColumn(
                name: "DiscountAmount",
                table: "spare_parts_orders",
                newName: "discount_amount");

            migrationBuilder.RenameColumn(
                name: "DeliveryNotes",
                table: "spare_parts_orders",
                newName: "delivery_notes");

            migrationBuilder.RenameColumn(
                name: "DeliveryArea",
                table: "spare_parts_orders",
                newName: "delivery_area");

            migrationBuilder.RenameColumn(
                name: "DeliveryAddress",
                table: "spare_parts_orders",
                newName: "delivery_address");

            migrationBuilder.RenameColumn(
                name: "CustomerPhone",
                table: "spare_parts_orders",
                newName: "customer_phone");

            migrationBuilder.RenameColumn(
                name: "CustomerName",
                table: "spare_parts_orders",
                newName: "customer_name");

            migrationBuilder.RenameColumn(
                name: "CustomerId",
                table: "spare_parts_orders",
                newName: "customer_id");

            migrationBuilder.RenameColumn(
                name: "CustomerEmail",
                table: "spare_parts_orders",
                newName: "customer_email");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "spare_parts_orders",
                newName: "created_at");

            migrationBuilder.RenameColumn(
                name: "CompanyName",
                table: "spare_parts_orders",
                newName: "company_name");

            migrationBuilder.RenameColumn(
                name: "CompanyId",
                table: "spare_parts_orders",
                newName: "company_id");

            migrationBuilder.RenameColumn(
                name: "BalanceDue",
                table: "spare_parts_orders",
                newName: "balance_due");

            migrationBuilder.RenameColumn(
                name: "AmountReceived",
                table: "spare_parts_orders",
                newName: "amount_received");

            migrationBuilder.RenameColumn(
                name: "AdminNotes",
                table: "spare_parts_orders",
                newName: "admin_notes");

            migrationBuilder.RenameIndex(
                name: "IX_SparePartsOrders_CustomerId",
                table: "spare_parts_orders",
                newName: "IX_spare_parts_orders_customer_id");

            migrationBuilder.RenameIndex(
                name: "IX_SparePartsOrders_CompanyId",
                table: "spare_parts_orders",
                newName: "IX_spare_parts_orders_company_id");

            migrationBuilder.RenameColumn(
                name: "Notes",
                table: "spare_parts_order_payments",
                newName: "notes");

            migrationBuilder.RenameColumn(
                name: "Amount",
                table: "spare_parts_order_payments",
                newName: "amount");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "spare_parts_order_payments",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "SparePartsOrderId",
                table: "spare_parts_order_payments",
                newName: "spare_parts_order_id");

            migrationBuilder.RenameColumn(
                name: "PaymentReference",
                table: "spare_parts_order_payments",
                newName: "payment_reference");

            migrationBuilder.RenameColumn(
                name: "PaymentMethod",
                table: "spare_parts_order_payments",
                newName: "payment_method");

            migrationBuilder.RenameColumn(
                name: "PaymentDate",
                table: "spare_parts_order_payments",
                newName: "payment_date");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "spare_parts_order_payments",
                newName: "created_at");

            migrationBuilder.RenameIndex(
                name: "IX_SparePartsOrderPayments_SparePartsOrderId",
                table: "spare_parts_order_payments",
                newName: "IX_spare_parts_order_payments_spare_parts_order_id");

            migrationBuilder.RenameColumn(
                name: "Quantity",
                table: "spare_parts_order_items",
                newName: "quantity");

            migrationBuilder.RenameColumn(
                name: "Id",
                table: "spare_parts_order_items",
                newName: "id");

            migrationBuilder.RenameColumn(
                name: "UnitPrice",
                table: "spare_parts_order_items",
                newName: "unit_price");

            migrationBuilder.RenameColumn(
                name: "TechnicalSpecifications",
                table: "spare_parts_order_items",
                newName: "technical_specifications");

            migrationBuilder.RenameColumn(
                name: "SparePartsOrderId",
                table: "spare_parts_order_items",
                newName: "spare_parts_order_id");

            migrationBuilder.RenameColumn(
                name: "PartNumber",
                table: "spare_parts_order_items",
                newName: "part_number");

            migrationBuilder.RenameColumn(
                name: "PartName",
                table: "spare_parts_order_items",
                newName: "part_name");

            migrationBuilder.RenameColumn(
                name: "PartId",
                table: "spare_parts_order_items",
                newName: "part_id");

            migrationBuilder.RenameColumn(
                name: "LineTotal",
                table: "spare_parts_order_items",
                newName: "line_total");

            migrationBuilder.RenameIndex(
                name: "IX_SparePartsOrderItems_SparePartsOrderId",
                table: "spare_parts_order_items",
                newName: "IX_spare_parts_order_items_spare_parts_order_id");

            migrationBuilder.RenameIndex(
                name: "IX_SparePartsOrderItems_PartId",
                table: "spare_parts_order_items",
                newName: "IX_spare_parts_order_items_part_id");

            migrationBuilder.AlterColumn<long>(
                name: "customer_id",
                table: "service_requests",
                type: "bigint",
                nullable: true,
                oldClrType: typeof(long),
                oldType: "bigint");

            migrationBuilder.AddColumn<string>(
                name: "additional_notes",
                table: "service_requests",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "business_name",
                table: "service_requests",
                type: "varchar(150)",
                maxLength: 150,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "contact_person",
                table: "service_requests",
                type: "varchar(100)",
                maxLength: 100,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "customer_phone",
                table: "service_requests",
                type: "varchar(50)",
                maxLength: 50,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "equipment_model",
                table: "service_requests",
                type: "varchar(100)",
                maxLength: 100,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "equipment_type",
                table: "service_requests",
                type: "varchar(100)",
                maxLength: 100,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "landmark_notes",
                table: "service_requests",
                type: "varchar(300)",
                maxLength: 300,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "location_area",
                table: "service_requests",
                type: "varchar(100)",
                maxLength: 100,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "service_address",
                table: "service_requests",
                type: "varchar(300)",
                maxLength: 300,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AddColumn<string>(
                name: "whatsapp_number",
                table: "service_requests",
                type: "varchar(50)",
                maxLength: 50,
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "status",
                table: "invoices",
                type: "varchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Draft",
                oldClrType: typeof(string),
                oldType: "varchar(20)",
                oldMaxLength: 20,
                oldDefaultValue: "Issued")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<decimal>(
                name: "subtotal",
                table: "spare_parts_orders",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m,
                oldClrType: typeof(decimal),
                oldType: "decimal(65,30)");

            migrationBuilder.AlterColumn<int>(
                name: "status",
                table: "spare_parts_orders",
                type: "int",
                nullable: false,
                defaultValue: 1,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AlterColumn<string>(
                name: "source",
                table: "spare_parts_orders",
                type: "varchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "Public Website",
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "city",
                table: "spare_parts_orders",
                type: "varchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "Dubai",
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<DateTime>(
                name: "updated_at",
                table: "spare_parts_orders",
                type: "datetime",
                nullable: false,
                defaultValueSql: "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
                oldClrType: typeof(DateTime),
                oldType: "datetime(6)");

            migrationBuilder.AlterColumn<decimal>(
                name: "total_amount",
                table: "spare_parts_orders",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m,
                oldClrType: typeof(decimal),
                oldType: "decimal(65,30)");

            migrationBuilder.AlterColumn<int>(
                name: "payment_status",
                table: "spare_parts_orders",
                type: "int",
                nullable: false,
                defaultValue: 1,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AlterColumn<string>(
                name: "order_reference",
                table: "spare_parts_orders",
                type: "varchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<decimal>(
                name: "discount_amount",
                table: "spare_parts_orders",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m,
                oldClrType: typeof(decimal),
                oldType: "decimal(65,30)");

            migrationBuilder.AlterColumn<string>(
                name: "delivery_notes",
                table: "spare_parts_orders",
                type: "text",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "longtext",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "delivery_area",
                table: "spare_parts_orders",
                type: "varchar(100)",
                maxLength: 100,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "longtext",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "delivery_address",
                table: "spare_parts_orders",
                type: "varchar(500)",
                maxLength: 500,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "customer_phone",
                table: "spare_parts_orders",
                type: "varchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "customer_name",
                table: "spare_parts_orders",
                type: "varchar(150)",
                maxLength: 150,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "customer_email",
                table: "spare_parts_orders",
                type: "varchar(150)",
                maxLength: 150,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<DateTime>(
                name: "created_at",
                table: "spare_parts_orders",
                type: "datetime",
                nullable: false,
                defaultValueSql: "CURRENT_TIMESTAMP",
                oldClrType: typeof(DateTime),
                oldType: "datetime(6)");

            migrationBuilder.AlterColumn<string>(
                name: "company_name",
                table: "spare_parts_orders",
                type: "varchar(150)",
                maxLength: 150,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "longtext",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<decimal>(
                name: "balance_due",
                table: "spare_parts_orders",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m,
                oldClrType: typeof(decimal),
                oldType: "decimal(65,30)");

            migrationBuilder.AlterColumn<decimal>(
                name: "amount_received",
                table: "spare_parts_orders",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m,
                oldClrType: typeof(decimal),
                oldType: "decimal(65,30)");

            migrationBuilder.AlterColumn<string>(
                name: "admin_notes",
                table: "spare_parts_orders",
                type: "text",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "longtext",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "notes",
                table: "spare_parts_order_payments",
                type: "text",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "longtext",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<decimal>(
                name: "amount",
                table: "spare_parts_order_payments",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(65,30)");

            migrationBuilder.AlterColumn<string>(
                name: "payment_reference",
                table: "spare_parts_order_payments",
                type: "varchar(100)",
                maxLength: 100,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "longtext",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "payment_method",
                table: "spare_parts_order_payments",
                type: "varchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "Bank Transfer",
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<DateTime>(
                name: "payment_date",
                table: "spare_parts_order_payments",
                type: "datetime",
                nullable: false,
                defaultValueSql: "CURRENT_TIMESTAMP",
                oldClrType: typeof(DateTime),
                oldType: "datetime(6)");

            migrationBuilder.AlterColumn<DateTime>(
                name: "created_at",
                table: "spare_parts_order_payments",
                type: "datetime",
                nullable: false,
                defaultValueSql: "CURRENT_TIMESTAMP",
                oldClrType: typeof(DateTime),
                oldType: "datetime(6)");

            migrationBuilder.AlterColumn<int>(
                name: "quantity",
                table: "spare_parts_order_items",
                type: "int",
                nullable: false,
                defaultValue: 1,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AlterColumn<decimal>(
                name: "unit_price",
                table: "spare_parts_order_items",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m,
                oldClrType: typeof(decimal),
                oldType: "decimal(65,30)");

            migrationBuilder.AlterColumn<string>(
                name: "technical_specifications",
                table: "spare_parts_order_items",
                type: "text",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "longtext",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "part_number",
                table: "spare_parts_order_items",
                type: "varchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "part_name",
                table: "spare_parts_order_items",
                type: "varchar(150)",
                maxLength: 150,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "longtext")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<decimal>(
                name: "line_total",
                table: "spare_parts_order_items",
                type: "decimal(12,2)",
                precision: 12,
                scale: 2,
                nullable: false,
                defaultValue: 0.00m,
                oldClrType: typeof(decimal),
                oldType: "decimal(65,30)");

            migrationBuilder.AddPrimaryKey(
                name: "PK_spare_parts_orders",
                table: "spare_parts_orders",
                column: "id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_spare_parts_order_payments",
                table: "spare_parts_order_payments",
                column: "id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_spare_parts_order_items",
                table: "spare_parts_order_items",
                column: "id");

            migrationBuilder.UpdateData(
                table: "companies",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "address", "company_name", "trn_number" },
                values: new object[] { "P.O. Box 94821, Dubai & Abu Dhabi, UAE", "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", "100492817200003" });

            migrationBuilder.CreateIndex(
                name: "IX_spare_parts_orders_order_reference",
                table: "spare_parts_orders",
                column: "order_reference",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_service_requests_customers_customer_id",
                table: "service_requests",
                column: "customer_id",
                principalTable: "customers",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_spare_parts_order_items_parts_part_id",
                table: "spare_parts_order_items",
                column: "part_id",
                principalTable: "parts",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_spare_parts_order_items_spare_parts_orders_spare_parts_order~",
                table: "spare_parts_order_items",
                column: "spare_parts_order_id",
                principalTable: "spare_parts_orders",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_spare_parts_order_payments_spare_parts_orders_spare_parts_or~",
                table: "spare_parts_order_payments",
                column: "spare_parts_order_id",
                principalTable: "spare_parts_orders",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_spare_parts_orders_companies_company_id",
                table: "spare_parts_orders",
                column: "company_id",
                principalTable: "companies",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_spare_parts_orders_customers_customer_id",
                table: "spare_parts_orders",
                column: "customer_id",
                principalTable: "customers",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_service_requests_customers_customer_id",
                table: "service_requests");

            migrationBuilder.DropForeignKey(
                name: "FK_spare_parts_order_items_parts_part_id",
                table: "spare_parts_order_items");

            migrationBuilder.DropForeignKey(
                name: "FK_spare_parts_order_items_spare_parts_orders_spare_parts_order~",
                table: "spare_parts_order_items");

            migrationBuilder.DropForeignKey(
                name: "FK_spare_parts_order_payments_spare_parts_orders_spare_parts_or~",
                table: "spare_parts_order_payments");

            migrationBuilder.DropForeignKey(
                name: "FK_spare_parts_orders_companies_company_id",
                table: "spare_parts_orders");

            migrationBuilder.DropForeignKey(
                name: "FK_spare_parts_orders_customers_customer_id",
                table: "spare_parts_orders");

            migrationBuilder.DropPrimaryKey(
                name: "PK_spare_parts_orders",
                table: "spare_parts_orders");

            migrationBuilder.DropIndex(
                name: "IX_spare_parts_orders_order_reference",
                table: "spare_parts_orders");

            migrationBuilder.DropPrimaryKey(
                name: "PK_spare_parts_order_payments",
                table: "spare_parts_order_payments");

            migrationBuilder.DropPrimaryKey(
                name: "PK_spare_parts_order_items",
                table: "spare_parts_order_items");

            migrationBuilder.DropColumn(
                name: "additional_notes",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "business_name",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "contact_person",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "customer_phone",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "equipment_model",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "equipment_type",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "landmark_notes",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "location_area",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "service_address",
                table: "service_requests");

            migrationBuilder.DropColumn(
                name: "whatsapp_number",
                table: "service_requests");

            migrationBuilder.RenameTable(
                name: "spare_parts_orders",
                newName: "SparePartsOrders");

            migrationBuilder.RenameTable(
                name: "spare_parts_order_payments",
                newName: "SparePartsOrderPayments");

            migrationBuilder.RenameTable(
                name: "spare_parts_order_items",
                newName: "SparePartsOrderItems");

            migrationBuilder.RenameColumn(
                name: "subtotal",
                table: "SparePartsOrders",
                newName: "Subtotal");

            migrationBuilder.RenameColumn(
                name: "status",
                table: "SparePartsOrders",
                newName: "Status");

            migrationBuilder.RenameColumn(
                name: "source",
                table: "SparePartsOrders",
                newName: "Source");

            migrationBuilder.RenameColumn(
                name: "city",
                table: "SparePartsOrders",
                newName: "City");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "SparePartsOrders",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "updated_at",
                table: "SparePartsOrders",
                newName: "UpdatedAt");

            migrationBuilder.RenameColumn(
                name: "total_amount",
                table: "SparePartsOrders",
                newName: "TotalAmount");

            migrationBuilder.RenameColumn(
                name: "payment_status",
                table: "SparePartsOrders",
                newName: "PaymentStatus");

            migrationBuilder.RenameColumn(
                name: "order_reference",
                table: "SparePartsOrders",
                newName: "OrderReference");

            migrationBuilder.RenameColumn(
                name: "discount_amount",
                table: "SparePartsOrders",
                newName: "DiscountAmount");

            migrationBuilder.RenameColumn(
                name: "delivery_notes",
                table: "SparePartsOrders",
                newName: "DeliveryNotes");

            migrationBuilder.RenameColumn(
                name: "delivery_area",
                table: "SparePartsOrders",
                newName: "DeliveryArea");

            migrationBuilder.RenameColumn(
                name: "delivery_address",
                table: "SparePartsOrders",
                newName: "DeliveryAddress");

            migrationBuilder.RenameColumn(
                name: "customer_phone",
                table: "SparePartsOrders",
                newName: "CustomerPhone");

            migrationBuilder.RenameColumn(
                name: "customer_name",
                table: "SparePartsOrders",
                newName: "CustomerName");

            migrationBuilder.RenameColumn(
                name: "customer_id",
                table: "SparePartsOrders",
                newName: "CustomerId");

            migrationBuilder.RenameColumn(
                name: "customer_email",
                table: "SparePartsOrders",
                newName: "CustomerEmail");

            migrationBuilder.RenameColumn(
                name: "created_at",
                table: "SparePartsOrders",
                newName: "CreatedAt");

            migrationBuilder.RenameColumn(
                name: "company_name",
                table: "SparePartsOrders",
                newName: "CompanyName");

            migrationBuilder.RenameColumn(
                name: "company_id",
                table: "SparePartsOrders",
                newName: "CompanyId");

            migrationBuilder.RenameColumn(
                name: "balance_due",
                table: "SparePartsOrders",
                newName: "BalanceDue");

            migrationBuilder.RenameColumn(
                name: "amount_received",
                table: "SparePartsOrders",
                newName: "AmountReceived");

            migrationBuilder.RenameColumn(
                name: "admin_notes",
                table: "SparePartsOrders",
                newName: "AdminNotes");

            migrationBuilder.RenameIndex(
                name: "IX_spare_parts_orders_customer_id",
                table: "SparePartsOrders",
                newName: "IX_SparePartsOrders_CustomerId");

            migrationBuilder.RenameIndex(
                name: "IX_spare_parts_orders_company_id",
                table: "SparePartsOrders",
                newName: "IX_SparePartsOrders_CompanyId");

            migrationBuilder.RenameColumn(
                name: "notes",
                table: "SparePartsOrderPayments",
                newName: "Notes");

            migrationBuilder.RenameColumn(
                name: "amount",
                table: "SparePartsOrderPayments",
                newName: "Amount");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "SparePartsOrderPayments",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "spare_parts_order_id",
                table: "SparePartsOrderPayments",
                newName: "SparePartsOrderId");

            migrationBuilder.RenameColumn(
                name: "payment_reference",
                table: "SparePartsOrderPayments",
                newName: "PaymentReference");

            migrationBuilder.RenameColumn(
                name: "payment_method",
                table: "SparePartsOrderPayments",
                newName: "PaymentMethod");

            migrationBuilder.RenameColumn(
                name: "payment_date",
                table: "SparePartsOrderPayments",
                newName: "PaymentDate");

            migrationBuilder.RenameColumn(
                name: "created_at",
                table: "SparePartsOrderPayments",
                newName: "CreatedAt");

            migrationBuilder.RenameIndex(
                name: "IX_spare_parts_order_payments_spare_parts_order_id",
                table: "SparePartsOrderPayments",
                newName: "IX_SparePartsOrderPayments_SparePartsOrderId");

            migrationBuilder.RenameColumn(
                name: "quantity",
                table: "SparePartsOrderItems",
                newName: "Quantity");

            migrationBuilder.RenameColumn(
                name: "id",
                table: "SparePartsOrderItems",
                newName: "Id");

            migrationBuilder.RenameColumn(
                name: "unit_price",
                table: "SparePartsOrderItems",
                newName: "UnitPrice");

            migrationBuilder.RenameColumn(
                name: "technical_specifications",
                table: "SparePartsOrderItems",
                newName: "TechnicalSpecifications");

            migrationBuilder.RenameColumn(
                name: "spare_parts_order_id",
                table: "SparePartsOrderItems",
                newName: "SparePartsOrderId");

            migrationBuilder.RenameColumn(
                name: "part_number",
                table: "SparePartsOrderItems",
                newName: "PartNumber");

            migrationBuilder.RenameColumn(
                name: "part_name",
                table: "SparePartsOrderItems",
                newName: "PartName");

            migrationBuilder.RenameColumn(
                name: "part_id",
                table: "SparePartsOrderItems",
                newName: "PartId");

            migrationBuilder.RenameColumn(
                name: "line_total",
                table: "SparePartsOrderItems",
                newName: "LineTotal");

            migrationBuilder.RenameIndex(
                name: "IX_spare_parts_order_items_spare_parts_order_id",
                table: "SparePartsOrderItems",
                newName: "IX_SparePartsOrderItems_SparePartsOrderId");

            migrationBuilder.RenameIndex(
                name: "IX_spare_parts_order_items_part_id",
                table: "SparePartsOrderItems",
                newName: "IX_SparePartsOrderItems_PartId");

            migrationBuilder.AlterColumn<long>(
                name: "customer_id",
                table: "service_requests",
                type: "bigint",
                nullable: false,
                defaultValue: 0L,
                oldClrType: typeof(long),
                oldType: "bigint",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "status",
                table: "invoices",
                type: "varchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Issued",
                oldClrType: typeof(string),
                oldType: "varchar(20)",
                oldMaxLength: 20,
                oldDefaultValue: "Draft")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<decimal>(
                name: "Subtotal",
                table: "SparePartsOrders",
                type: "decimal(65,30)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(12,2)",
                oldPrecision: 12,
                oldScale: 2,
                oldDefaultValue: 0.00m);

            migrationBuilder.AlterColumn<int>(
                name: "Status",
                table: "SparePartsOrders",
                type: "int",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int",
                oldDefaultValue: 1);

            migrationBuilder.AlterColumn<string>(
                name: "Source",
                table: "SparePartsOrders",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(50)",
                oldMaxLength: 50,
                oldDefaultValue: "Public Website")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "City",
                table: "SparePartsOrders",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(100)",
                oldMaxLength: 100,
                oldDefaultValue: "Dubai")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<DateTime>(
                name: "UpdatedAt",
                table: "SparePartsOrders",
                type: "datetime(6)",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "datetime",
                oldDefaultValueSql: "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP");

            migrationBuilder.AlterColumn<decimal>(
                name: "TotalAmount",
                table: "SparePartsOrders",
                type: "decimal(65,30)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(12,2)",
                oldPrecision: 12,
                oldScale: 2,
                oldDefaultValue: 0.00m);

            migrationBuilder.AlterColumn<int>(
                name: "PaymentStatus",
                table: "SparePartsOrders",
                type: "int",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int",
                oldDefaultValue: 1);

            migrationBuilder.AlterColumn<string>(
                name: "OrderReference",
                table: "SparePartsOrders",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(50)",
                oldMaxLength: 50)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<decimal>(
                name: "DiscountAmount",
                table: "SparePartsOrders",
                type: "decimal(65,30)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(12,2)",
                oldPrecision: 12,
                oldScale: 2,
                oldDefaultValue: 0.00m);

            migrationBuilder.AlterColumn<string>(
                name: "DeliveryNotes",
                table: "SparePartsOrders",
                type: "longtext",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "DeliveryArea",
                table: "SparePartsOrders",
                type: "longtext",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "varchar(100)",
                oldMaxLength: 100,
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "DeliveryAddress",
                table: "SparePartsOrders",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(500)",
                oldMaxLength: 500)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "CustomerPhone",
                table: "SparePartsOrders",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(50)",
                oldMaxLength: 50)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "CustomerName",
                table: "SparePartsOrders",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(150)",
                oldMaxLength: 150)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "CustomerEmail",
                table: "SparePartsOrders",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(150)",
                oldMaxLength: 150)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<DateTime>(
                name: "CreatedAt",
                table: "SparePartsOrders",
                type: "datetime(6)",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "datetime",
                oldDefaultValueSql: "CURRENT_TIMESTAMP");

            migrationBuilder.AlterColumn<string>(
                name: "CompanyName",
                table: "SparePartsOrders",
                type: "longtext",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "varchar(150)",
                oldMaxLength: 150,
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<decimal>(
                name: "BalanceDue",
                table: "SparePartsOrders",
                type: "decimal(65,30)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(12,2)",
                oldPrecision: 12,
                oldScale: 2,
                oldDefaultValue: 0.00m);

            migrationBuilder.AlterColumn<decimal>(
                name: "AmountReceived",
                table: "SparePartsOrders",
                type: "decimal(65,30)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(12,2)",
                oldPrecision: 12,
                oldScale: 2,
                oldDefaultValue: 0.00m);

            migrationBuilder.AlterColumn<string>(
                name: "AdminNotes",
                table: "SparePartsOrders",
                type: "longtext",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "Notes",
                table: "SparePartsOrderPayments",
                type: "longtext",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<decimal>(
                name: "Amount",
                table: "SparePartsOrderPayments",
                type: "decimal(65,30)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(12,2)",
                oldPrecision: 12,
                oldScale: 2);

            migrationBuilder.AlterColumn<string>(
                name: "PaymentReference",
                table: "SparePartsOrderPayments",
                type: "longtext",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "varchar(100)",
                oldMaxLength: 100,
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "PaymentMethod",
                table: "SparePartsOrderPayments",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(50)",
                oldMaxLength: 50,
                oldDefaultValue: "Bank Transfer")
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<DateTime>(
                name: "PaymentDate",
                table: "SparePartsOrderPayments",
                type: "datetime(6)",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "datetime",
                oldDefaultValueSql: "CURRENT_TIMESTAMP");

            migrationBuilder.AlterColumn<DateTime>(
                name: "CreatedAt",
                table: "SparePartsOrderPayments",
                type: "datetime(6)",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "datetime",
                oldDefaultValueSql: "CURRENT_TIMESTAMP");

            migrationBuilder.AlterColumn<int>(
                name: "Quantity",
                table: "SparePartsOrderItems",
                type: "int",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int",
                oldDefaultValue: 1);

            migrationBuilder.AlterColumn<decimal>(
                name: "UnitPrice",
                table: "SparePartsOrderItems",
                type: "decimal(65,30)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(12,2)",
                oldPrecision: 12,
                oldScale: 2,
                oldDefaultValue: 0.00m);

            migrationBuilder.AlterColumn<string>(
                name: "TechnicalSpecifications",
                table: "SparePartsOrderItems",
                type: "longtext",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "PartNumber",
                table: "SparePartsOrderItems",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(50)",
                oldMaxLength: 50)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<string>(
                name: "PartName",
                table: "SparePartsOrderItems",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(150)",
                oldMaxLength: 150)
                .Annotation("MySql:CharSet", "utf8mb4")
                .OldAnnotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.AlterColumn<decimal>(
                name: "LineTotal",
                table: "SparePartsOrderItems",
                type: "decimal(65,30)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(12,2)",
                oldPrecision: 12,
                oldScale: 2,
                oldDefaultValue: 0.00m);

            migrationBuilder.AddPrimaryKey(
                name: "PK_SparePartsOrders",
                table: "SparePartsOrders",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_SparePartsOrderPayments",
                table: "SparePartsOrderPayments",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_SparePartsOrderItems",
                table: "SparePartsOrderItems",
                column: "Id");

            migrationBuilder.InsertData(
                table: "audit_logs",
                columns: new[] { "id", "action", "created_at", "entity_id", "entity_name", "performed_by_user_id" },
                values: new object[,]
                {
                    { 1L, "Public inquiry submitted SR-2026-0001 for ABC Industrial Laundry LLC", new DateTime(2026, 2, 10, 10, 10, 0, 0, DateTimeKind.Utc), 1L, "ServiceRequest", 1L },
                    { 2L, "Assigned Lead Service Engineer Ahmed Rahman to ticket SR-2026-0002", new DateTime(2026, 2, 10, 10, 30, 0, 0, DateTimeKind.Utc), 2L, "ServiceRequest", 1L },
                    { 3L, "Issued commercial quotation QT-2026-0002 for AED 4,500.00", new DateTime(2026, 2, 9, 14, 0, 0, 0, DateTimeKind.Utc), 2L, "Quotation", 1L },
                    { 4L, "Client approved quotation QT-2026-0002; status set to Approved", new DateTime(2026, 2, 10, 5, 0, 0, 0, DateTimeKind.Utc), 2L, "Quotation", 1L },
                    { 5L, "Generated billing invoice INV-2026-0001 for AED 4,500.00", new DateTime(2026, 2, 10, 6, 0, 0, 0, DateTimeKind.Utc), 1L, "Invoice", 1L },
                    { 6L, "Partial payment of AED 2,000.00 received for INV-2026-0001", new DateTime(2026, 2, 10, 7, 0, 0, 0, DateTimeKind.Utc), 1L, "Invoice", 1L },
                    { 7L, "Payment confirmed for invoice INV-2026-0002; status updated to Paid", new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), 2L, "Invoice", 1L }
                });

            migrationBuilder.UpdateData(
                table: "companies",
                keyColumn: "id",
                keyValue: 1L,
                columns: new[] { "address", "company_name", "trn_number" },
                values: new object[] { "Riyadh Street, Oud Metha, Dubai, UAE", "Grand Hyatt Dubai Laundry Operations", "100293847500003" });

            migrationBuilder.InsertData(
                table: "companies",
                columns: new[] { "id", "address", "BankAccountName", "BankName", "city", "company_name", "ContactEmail", "ContactPhone", "created_at", "DefaultCurrency", "DefaultFooterText", "DefaultPaymentTerms", "default_vat_rate", "DefaultWarrantyDescription", "DefaultWarrantyDuration", "DefaultWarrantyUnit", "Iban", "InvoiceFooterText", "is_vat_enabled_default", "LogoUrl", "QuotationFooterText", "SwiftCode", "trade_license_number", "trn_number", "updated_at", "Website" },
                values: new object[,]
                {
                    { 2L, "Jebel Ali Industrial Area 1, Dubai, UAE", "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)", "Dubai", "ABC Industrial Laundry LLC", "info@magnavolt.ae", "+971 4 888 9900", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "AED", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE", "Net 30 Days", 5.00m, "Commercial warranty on OEM spare parts & workmanship", 90, "Days", "AE48 0260 0000 1234 5678 901", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Tax Invoice  |  P.O. Box 94821, Dubai, UAE", true, "assets/logo/primary/primary.png", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Quotation  |  P.O. Box 94821, Dubai, UAE", "CBDUAE2X", "CN-9823741", "100384756200003", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "www.magnavolt.ae" },
                    { 3L, "Al Quoz Industrial Area 3, Dubai, UAE", "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)", "Dubai", "Dubai Manufacturing LLC", "info@magnavolt.ae", "+971 4 888 9900", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "AED", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE", "Net 30 Days", 5.00m, "Commercial warranty on OEM spare parts & workmanship", 90, "Days", "AE48 0260 0000 1234 5678 901", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Tax Invoice  |  P.O. Box 94821, Dubai, UAE", true, "assets/logo/primary/primary.png", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Quotation  |  P.O. Box 94821, Dubai, UAE", "CBDUAE2X", "CN-4482910", "100475869300003", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "www.magnavolt.ae" },
                    { 4L, "Industrial Area 11, Sharjah, UAE", "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)", "Sharjah", "Gulf Technical Services", "info@magnavolt.ae", "+971 4 888 9900", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "AED", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE", "Net 30 Days", 5.00m, "Commercial warranty on OEM spare parts & workmanship", 90, "Days", "AE48 0260 0000 1234 5678 901", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Tax Invoice  |  P.O. Box 94821, Dubai, UAE", true, "assets/logo/primary/primary.png", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Quotation  |  P.O. Box 94821, Dubai, UAE", "CBDUAE2X", "CN-8819203", "100566970400003", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "www.magnavolt.ae" },
                    { 5L, "Mussafah Industrial City, Abu Dhabi, UAE", "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C", "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)", "Abu Dhabi", "Emirates Food Processing LLC", "info@magnavolt.ae", "+971 4 888 9900", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "AED", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE", "Net 30 Days", 5.00m, "Commercial warranty on OEM spare parts & workmanship", 90, "Days", "AE48 0260 0000 1234 5678 901", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Tax Invoice  |  P.O. Box 94821, Dubai, UAE", true, "assets/logo/primary/primary.png", "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Quotation  |  P.O. Box 94821, Dubai, UAE", "CBDUAE2X", "CN-3391024", "100657081500003", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "www.magnavolt.ae" }
                });

            migrationBuilder.InsertData(
                table: "customers",
                columns: new[] { "id", "company_id", "created_at", "email", "first_name", "last_name", "phone", "updated_at" },
                values: new object[] { 1L, 1L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "r.maktoum@grandhyattdubai.ae", "Rashid", "Al-Maktoum", "+971501234567", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.InsertData(
                table: "equipment",
                columns: new[] { "id", "brand", "company_id", "created_at", "equipment_type", "location_notes", "model", "serial_number", "updated_at" },
                values: new object[] { 1L, "Electrolux Professional", 1L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Washer-Extractor 28kg", "Main Laundry Room - Bay 1", "WX-628", "ELX-2024-88391", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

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

            migrationBuilder.InsertData(
                table: "parts",
                columns: new[] { "id", "category", "created_at", "default_selling_price", "description", "ImageUrl", "is_active", "minimum_stock_quantity", "part_name", "part_number", "stock_quantity", "stock_status", "updated_at" },
                values: new object[,]
                {
                    { 1L, "Washer Parts", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 350.00m, "Heavy-duty rubber door seal gasket.", null, true, 5, "Electrolux Washer Door Seal Gasket 28kg", "PRT-ELX-001", 15, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 2L, "Washer Parts", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 780.00m, "3-inch motorized drain valve.", null, true, 3, "Electrolux Drain Valve Assembly 3 Inch", "PRT-ELX-002", 8, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 3L, "Electronics", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 2450.00m, "5.5kW variable frequency drive board.", null, true, 2, "Electrolux Inverter Motor Control Board 5.5kW", "PRT-ELX-003", 4, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 4L, "Valves & Piping", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 420.00m, "Dual inlet water solenoid valve.", null, true, 5, "Girbau HS-6028 Water Inlet Solenoid Valve", "PRT-GRB-004", 20, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "parts",
                columns: new[] { "id", "category", "created_at", "default_selling_price", "description", "ImageUrl", "is_active", "minimum_stock_quantity", "part_name", "part_number", "stock_status", "updated_at" },
                values: new object[] { 5L, "Ironer Parts", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 1850.00m, "12kW electric heating element bar.", null, true, 2, "Girbau Industrial Ironer Heating Element 12kW", "PRT-GRB-005", "OnOrder", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.InsertData(
                table: "parts",
                columns: new[] { "id", "category", "created_at", "default_selling_price", "description", "ImageUrl", "is_active", "minimum_stock_quantity", "part_name", "part_number", "stock_quantity", "stock_status", "updated_at" },
                values: new object[,]
                {
                    { 6L, "Dryer Parts", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 290.00m, "Stainless steel mesh lint filter.", null, true, 4, "Primus T24 Tumble Dryer Lint Screen Filter", "PRT-PRM-006", 12, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 7L, "Belts & Drive", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 195.00m, "Heat-resistant v-belt 1850mm.", null, true, 3, "Primus High-Temperature Dryer Drive Belt 1850mm", "PRT-PRM-007", 10, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 8L, "Ironer Supplies", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 3200.00m, "High-temp Nomex felt wrap roll.", null, true, 1, "Lapauw Ironer Nomex Padding Felt Roller Wrap", "PRT-LAP-008", 3, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 9L, "Mechanical", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 1450.00m, "Complete main shaft bearing housing set.", null, true, 2, "Lavamac Heavy Duty Bearing Kit & Shaft Seal", "PRT-LAV-009", 5, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 10L, "Sensors & Switches", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 650.00m, "Infrared item detection sensor.", null, true, 2, "Kannegiesser Folding Machine Photocell Sensor", "PRT-KAN-010", 7, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 11L, "Steam Fittings", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 380.00m, "Thermostatic steam trap internal kit.", null, true, 5, "Chicago Ironer Steam Trap Repair Kit 1/2 Inch", "PRT-CHI-011", 14, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "parts",
                columns: new[] { "id", "category", "created_at", "default_selling_price", "description", "ImageUrl", "is_active", "minimum_stock_quantity", "part_name", "part_number", "stock_status", "updated_at" },
                values: new object[] { 12L, "Washer Parts", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 4100.00m, "Heavy industrial drum seal ring.", null, true, 1, "Jensen Tunnel Washer Perforated Drum Seal Ring", "PRT-JEN-012", "OnOrder", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) });

            migrationBuilder.InsertData(
                table: "parts",
                columns: new[] { "id", "category", "created_at", "default_selling_price", "description", "ImageUrl", "is_active", "minimum_stock_quantity", "part_name", "part_number", "stock_quantity", "stock_status", "updated_at" },
                values: new object[,]
                {
                    { 13L, "Hoses & Fittings", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 260.00m, "Flexible braided stainless steam hose.", null, true, 5, "Universal Commercial Steam Hose 1/2 Inch 2 Meters", "PRT-GEN-013", 18, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 14L, "Dosing Systems", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 180.00m, "Peristaltic chemical dosing tube.", null, true, 10, "Industrial Laundry Chemical Injection Pump Tube", "PRT-GEN-014", 25, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 15L, "Electronics", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), 520.00m, "Microprocessor temperature controller module.", null, true, 3, "Digital Temperature Thermostat Controller 230V", "PRT-GEN-015", 9, "InStock", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "SparePartsOrders",
                columns: new[] { "Id", "AdminNotes", "AmountReceived", "BalanceDue", "City", "CompanyId", "CompanyName", "CreatedAt", "CustomerEmail", "CustomerId", "CustomerName", "CustomerPhone", "DeliveryAddress", "DeliveryArea", "DeliveryNotes", "DiscountAmount", "OrderReference", "PaymentStatus", "Source", "Status", "Subtotal", "TotalAmount", "UpdatedAt" },
                values: new object[,]
                {
                    { 1L, null, 0.00m, 700.00m, "Dubai", 1L, "Grand Hyatt Dubai Laundry Operations", new DateTime(2026, 2, 10, 10, 5, 0, 0, DateTimeKind.Utc), "r.maktoum@grandhyattdubai.ae", 1L, "Rashid Al-Maktoum", "+971501234567", "Riyadh Street, Oud Metha", "Oud Metha", null, 0.00m, "PO-2026-0001", 1, "Public Website", 1, 700.00m, 700.00m, new DateTime(2026, 2, 10, 10, 5, 0, 0, DateTimeKind.Utc) },
                    { 6L, null, 1450.00m, 0.00m, "Dubai", 1L, "Grand Hyatt Dubai Laundry Operations", new DateTime(2026, 2, 7, 10, 0, 0, 0, DateTimeKind.Utc), "r.maktoum@grandhyattdubai.ae", 1L, "Rashid Al-Maktoum", "+971501234567", "Riyadh Street, Oud Metha", "Oud Metha", null, 0.00m, "PO-2026-0006", 3, "Public Website", 6, 1450.00m, 1450.00m, new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "customers",
                columns: new[] { "id", "company_id", "created_at", "email", "first_name", "last_name", "phone", "updated_at" },
                values: new object[,]
                {
                    { 2L, 2L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "j.smith@abc-laundry.ae", "Johnathan", "Smith", "+971509876543", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 3L, 3L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "m.hassan@dubaimanufacturing.ae", "Mohammed", "Al-Hassan", "+971554321098", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 4L, 4L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "ahmed@gulftech.ae", "Ahmed", "Mansoor", "+971526543210", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 5L, 5L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "faisal@emiratesfood.ae", "Faisal", "Al-Zahrani", "+971503210987", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "equipment",
                columns: new[] { "id", "brand", "company_id", "created_at", "equipment_type", "location_notes", "model", "serial_number", "updated_at" },
                values: new object[,]
                {
                    { 2L, "Boch", 2L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Industrial Laundry Boiler", "Boiler Room North", "BLR-500", "BCH-2023-44102", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 3L, "Siemens", 3L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Drive Motor Assembly", "Production Line 2 Motor Housing", "1LE1001", "SIE-2025-99214", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 4L, "Grundfos", 4L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Centrifugal Pump", "Primary Cooling Loop", "CR-45", "GRN-2024-77301", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) },
                    { 5L, "ABB", 5L, new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc), "Frequency Drive System", "Main Processing Plant Panel 3", "ACS-580", "ABB-2025-33419", new DateTime(2026, 2, 10, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "service_requests",
                columns: new[] { "id", "assigned_staff_member_id", "closed_at", "created_at", "customer_id", "diagnosed_at", "diagnostic_findings", "equipment_id", "estimated_labor_hours", "preferred_visit_date", "priority", "problem_description", "recommended_scope", "reference_code", "service_type", "status", "updated_at" },
                values: new object[,]
                {
                    { 2L, 1L, null, new DateTime(2026, 2, 10, 10, 20, 0, 0, DateTimeKind.Utc), 1L, null, null, 1L, null, new DateTime(2026, 2, 11, 10, 0, 0, 0, DateTimeKind.Utc), "High", "Electrolux washer drum motor emitting high-pitch friction noise on spin cycle.", null, "SR-2026-0002", "Standard", "InspectionRequired", new DateTime(2026, 2, 10, 10, 30, 0, 0, DateTimeKind.Utc) },
                    { 6L, 1L, new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 2, 7, 10, 0, 0, 0, DateTimeKind.Utc), 1L, new DateTime(2026, 2, 7, 13, 0, 0, 0, DateTimeKind.Utc), "Shaft seal severely cracked causing water leak.", 1L, 4.50m, new DateTime(2026, 2, 7, 10, 0, 0, 0, DateTimeKind.Utc), "High", "Washer main drum shaft seal replacement and water valve overhaul.", "Replace main shaft seal, replace solenoid valve, full spin test.", "SR-2026-0006", "Standard", "Completed", new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "SparePartsOrderItems",
                columns: new[] { "Id", "LineTotal", "PartId", "PartName", "PartNumber", "Quantity", "SparePartsOrderId", "TechnicalSpecifications", "UnitPrice" },
                values: new object[,]
                {
                    { 1L, 700.00m, 1L, "Electrolux Washer Door Seal Gasket 28kg", "PRT-ELX-001", 2, 1L, null, 350.00m },
                    { 6L, 1450.00m, 9L, "Lavamac Heavy Duty Bearing Kit & Shaft Seal", "PRT-LAV-009", 1, 6L, null, 1450.00m }
                });

            migrationBuilder.InsertData(
                table: "SparePartsOrderPayments",
                columns: new[] { "Id", "Amount", "CreatedAt", "Notes", "PaymentDate", "PaymentMethod", "PaymentReference", "SparePartsOrderId" },
                values: new object[] { 4L, 1450.00m, new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), "Cash received upon delivery at site.", new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), "Cash on Delivery", "COD-2026-110", 6L });

            migrationBuilder.InsertData(
                table: "SparePartsOrders",
                columns: new[] { "Id", "AdminNotes", "AmountReceived", "BalanceDue", "City", "CompanyId", "CompanyName", "CreatedAt", "CustomerEmail", "CustomerId", "CustomerName", "CustomerPhone", "DeliveryAddress", "DeliveryArea", "DeliveryNotes", "DiscountAmount", "OrderReference", "PaymentStatus", "Source", "Status", "Subtotal", "TotalAmount", "UpdatedAt" },
                values: new object[,]
                {
                    { 2L, null, 0.00m, 1560.00m, "Dubai", 2L, "ABC Industrial Laundry LLC", new DateTime(2026, 2, 10, 8, 0, 0, 0, DateTimeKind.Utc), "j.smith@abc-laundry.ae", 2L, "Johnathan Smith", "+971509876543", "Jebel Ali Industrial Area 1", "Jebel Ali", null, 0.00m, "PO-2026-0002", 1, "Public Website", 2, 1560.00m, 1560.00m, new DateTime(2026, 2, 10, 9, 0, 0, 0, DateTimeKind.Utc) },
                    { 3L, null, 1000.00m, 1450.00m, "Dubai", 3L, "Dubai Manufacturing LLC", new DateTime(2026, 2, 10, 5, 0, 0, 0, DateTimeKind.Utc), "m.hassan@dubaimanufacturing.ae", 3L, "Mohammed Al-Hassan", "+971554321098", "Al Quoz Industrial Area 3", "Al Quoz", null, 0.00m, "PO-2026-0003", 2, "Public Website", 3, 2450.00m, 2450.00m, new DateTime(2026, 2, 10, 7, 0, 0, 0, DateTimeKind.Utc) },
                    { 4L, null, 1850.00m, 0.00m, "Sharjah", 4L, "Gulf Technical Services", new DateTime(2026, 2, 9, 10, 0, 0, 0, DateTimeKind.Utc), "ahmed@gulftech.ae", 4L, "Ahmed Mansoor", "+971526543210", "Industrial Area 11", "Industrial Area", null, 0.00m, "PO-2026-0004", 3, "Public Website", 4, 1850.00m, 1850.00m, new DateTime(2026, 2, 10, 6, 0, 0, 0, DateTimeKind.Utc) },
                    { 5L, null, 3200.00m, 0.00m, "Abu Dhabi", 5L, "Emirates Food Processing LLC", new DateTime(2026, 2, 8, 10, 0, 0, 0, DateTimeKind.Utc), "faisal@emiratesfood.ae", 5L, "Faisal Al-Zahrani", "+971503210987", "Mussafah Industrial City", "Mussafah", null, 0.00m, "PO-2026-0005", 3, "Public Website", 5, 3200.00m, 3200.00m, new DateTime(2026, 2, 9, 10, 0, 0, 0, DateTimeKind.Utc) }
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
                table: "service_requests",
                columns: new[] { "id", "assigned_staff_member_id", "closed_at", "created_at", "customer_id", "diagnosed_at", "diagnostic_findings", "equipment_id", "estimated_labor_hours", "preferred_visit_date", "priority", "problem_description", "recommended_scope", "reference_code", "service_type", "status", "updated_at" },
                values: new object[,]
                {
                    { 1L, null, null, new DateTime(2026, 2, 10, 10, 10, 0, 0, DateTimeKind.Utc), 2L, null, null, 2L, null, new DateTime(2026, 2, 12, 10, 0, 0, 0, DateTimeKind.Utc), "Normal", "Steam valve actuator showing intermittent pressure drop during peak cycle.", null, "SR-2026-0001", "Standard", "PendingReview", new DateTime(2026, 2, 10, 10, 10, 0, 0, DateTimeKind.Utc) },
                    { 3L, 2L, null, new DateTime(2026, 2, 10, 4, 0, 0, 0, DateTimeKind.Utc), 3L, new DateTime(2026, 2, 10, 9, 0, 0, 0, DateTimeKind.Utc), "Drive motor shaft bearing shows excessive wear and abnormal vibration.", 3L, 4.00m, new DateTime(2026, 2, 10, 5, 0, 0, 0, DateTimeKind.Utc), "High", "Drive motor shaft bearing shows excessive wear and abnormal vibration under load.", "Replace motor drive bearing, inspect coupling alignment, and recalibrate frequency drive.", "SR-2026-0003", "Standard", "Quoted", new DateTime(2026, 2, 10, 9, 0, 0, 0, DateTimeKind.Utc) },
                    { 4L, 3L, null, new DateTime(2026, 2, 9, 20, 0, 0, 0, DateTimeKind.Utc), 4L, new DateTime(2026, 2, 10, 2, 0, 0, 0, DateTimeKind.Utc), "Pump mechanical seal degraded due to thermal cycling.", 4L, 3.50m, new DateTime(2026, 2, 9, 22, 0, 0, 0, DateTimeKind.Utc), "Normal", "Centrifugal pump mechanical seal leaking cooling fluid.", "Replace mechanical seal kit, flush pump casing, and test pressure.", "SR-2026-0004", "Standard", "Quoted", new DateTime(2026, 2, 10, 2, 0, 0, 0, DateTimeKind.Utc) },
                    { 5L, 2L, null, new DateTime(2026, 2, 9, 10, 0, 0, 0, DateTimeKind.Utc), 5L, new DateTime(2026, 2, 9, 12, 0, 0, 0, DateTimeKind.Utc), "VFD power module phase imbalance causing breaker trip.", 5L, 5.00m, new DateTime(2026, 2, 9, 10, 0, 0, 0, DateTimeKind.Utc), "Emergency", "Frequency drive tripping main breaker under heavy conveyor load.", "Replace ABB frequency drive module and recalibrate system.", "SR-2026-0005", "Standard", "InProgress", new DateTime(2026, 2, 10, 8, 0, 0, 0, DateTimeKind.Utc) },
                    { 7L, null, null, new DateTime(2026, 2, 6, 10, 0, 0, 0, DateTimeKind.Utc), 2L, null, null, 2L, null, new DateTime(2026, 2, 6, 10, 0, 0, 0, DateTimeKind.Utc), "Normal", "Routine inspection request put on hold pending customer facility expansion.", null, "SR-2026-0007", "Standard", "OnHold", new DateTime(2026, 2, 6, 10, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "SparePartsOrderItems",
                columns: new[] { "Id", "LineTotal", "PartId", "PartName", "PartNumber", "Quantity", "SparePartsOrderId", "TechnicalSpecifications", "UnitPrice" },
                values: new object[,]
                {
                    { 2L, 1560.00m, 2L, "Electrolux Drain Valve Assembly 3 Inch", "PRT-ELX-002", 2, 2L, null, 780.00m },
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
                table: "quotations",
                columns: new[] { "id", "ApprovedByStaffId", "created_at", "currency_code", "grand_total", "Notes", "parent_quotation_id", "PaymentTerms", "PreparedByStaffId", "quotation_number", "ReviewedByStaffId", "ScopeSummary", "service_request_id", "status", "subtotal", "updated_at", "ValidUntil", "vat_rate", "WarrantyDescription", "WarrantyDuration", "WarrantyUnit" },
                values: new object[,]
                {
                    { 1L, null, new DateTime(2026, 2, 10, 4, 0, 0, 0, DateTimeKind.Utc), "AED", 1800.00m, null, null, "Net 30 Days", 3L, "QT-2026-0001", null, "Centrifugal Pump Mechanical Seal Kit & Pressure Testing", 4L, "Sent", 1800.00m, new DateTime(2026, 2, 10, 4, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 3, 12, 10, 0, 0, 0, DateTimeKind.Utc), 5.00m, "Commercial warranty on Grundfos pump parts & labor", 90, "Days" },
                    { 2L, 1L, new DateTime(2026, 2, 9, 14, 0, 0, 0, DateTimeKind.Utc), "AED", 4500.00m, null, null, "Net 30 Days", 2L, "QT-2026-0002", null, "Emergency Frequency Drive System Overhaul & Recalibration", 5L, "Approved", 4500.00m, new DateTime(2026, 2, 10, 5, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 3, 12, 10, 0, 0, 0, DateTimeKind.Utc), 5.00m, "Full warranty on ABB VFD module & installation", 90, "Days" }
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

            migrationBuilder.AddForeignKey(
                name: "FK_service_requests_customers_customer_id",
                table: "service_requests",
                column: "customer_id",
                principalTable: "customers",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_SparePartsOrderItems_SparePartsOrders_SparePartsOrderId",
                table: "SparePartsOrderItems",
                column: "SparePartsOrderId",
                principalTable: "SparePartsOrders",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SparePartsOrderItems_parts_PartId",
                table: "SparePartsOrderItems",
                column: "PartId",
                principalTable: "parts",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SparePartsOrderPayments_SparePartsOrders_SparePartsOrderId",
                table: "SparePartsOrderPayments",
                column: "SparePartsOrderId",
                principalTable: "SparePartsOrders",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SparePartsOrders_companies_CompanyId",
                table: "SparePartsOrders",
                column: "CompanyId",
                principalTable: "companies",
                principalColumn: "id");

            migrationBuilder.AddForeignKey(
                name: "FK_SparePartsOrders_customers_CustomerId",
                table: "SparePartsOrders",
                column: "CustomerId",
                principalTable: "customers",
                principalColumn: "id");
        }
    }
}
