using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Magnavolt.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class SeedInitialData : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "companies",
                columns: new[] { "id", "address", "city", "company_name", "created_at", "trade_license_number", "trn_number", "updated_at" },
                values: new object[,]
                {
                    { 1L, "Riyadh Street, Oud Metha, Dubai, UAE", "Dubai", "Grand Hyatt Dubai Laundry Operations", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "TL-DXB-987654", "100234567800003", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 2L, "Jebel Ali Industrial Area 1, Dubai, UAE", "Dubai", "ABC Industrial Laundry LLC", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "CN-9823741", "100384756200003", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "parts",
                columns: new[] { "id", "category", "created_at", "part_name", "part_number", "price_aed", "stock_status" },
                values: new object[,]
                {
                    { 1L, "Washer Parts", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Electrolux Washer Door Seal Gasket 28kg", "PRT-ELX-001", 350.00m, "InStock" },
                    { 2L, "Washer Parts", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Electrolux Drain Valve Assembly 3 Inch", "PRT-ELX-002", 780.00m, "InStock" },
                    { 3L, "Electronics", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Electrolux Inverter Motor Control Board 5.5kW", "PRT-ELX-003", 2450.00m, "InStock" },
                    { 4L, "Valves & Piping", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Girbau HS-6028 Water Inlet Solenoid Valve", "PRT-GRB-004", 420.00m, "InStock" },
                    { 5L, "Ironer Parts", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Girbau Industrial Ironer Heating Element 12kW", "PRT-GRB-005", 1850.00m, "OnOrder" },
                    { 6L, "Dryer Parts", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Primus T24 Tumble Dryer Lint Screen Filter", "PRT-PRM-006", 290.00m, "InStock" },
                    { 7L, "Belts & Drive", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Primus High-Temperature Dryer Drive Belt 1850mm", "PRT-PRM-007", 195.00m, "InStock" },
                    { 8L, "Ironer Supplies", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Lapauw Ironer Nomex Padding Felt Roller Wrap", "PRT-LAP-008", 3200.00m, "InStock" },
                    { 9L, "Mechanical", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Lavamac Heavy Duty Bearing Kit & Shaft Seal", "PRT-LAV-009", 1450.00m, "InStock" },
                    { 10L, "Sensors & Switches", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Kannegiesser Folding Machine Photocell Sensor", "PRT-KAN-010", 650.00m, "InStock" },
                    { 11L, "Steam Fittings", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Chicago Ironer Steam Trap Repair Kit 1/2 Inch", "PRT-CHI-011", 380.00m, "InStock" },
                    { 12L, "Washer Parts", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Jensen Tunnel Washer Perforated Drum Seal Ring", "PRT-JEN-012", 4100.00m, "OnOrder" },
                    { 13L, "Hoses & Fittings", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Universal Commercial Steam Hose 1/2 Inch 2 Meters", "PRT-GEN-013", 260.00m, "InStock" },
                    { 14L, "Dosing Systems", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Industrial Laundry Chemical Injection Pump Tube", "PRT-GEN-014", 180.00m, "InStock" },
                    { 15L, "Electronics", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Digital Temperature Thermostat Controller 230V", "PRT-GEN-015", 520.00m, "InStock" }
                });

            migrationBuilder.InsertData(
                table: "staff_members",
                columns: new[] { "id", "expertise", "is_active", "phone_number", "staff_name" },
                values: new object[,]
                {
                    { 1L, "Commercial Laundry Machinery Lead", true, "+971 50 111 2233", "Tariq Al-Mansoori" },
                    { 2L, "Electrical & Control Systems Specialist", true, "+971 50 222 3344", "Vikram Patel" },
                    { 3L, "Steam Boiler & Hydraulic Technician", true, "+971 50 333 4455", "Hassan Raza" }
                });

            migrationBuilder.InsertData(
                table: "users",
                columns: new[] { "id", "created_at", "email", "is_active", "password_hash", "role", "updated_at", "username" },
                values: new object[] { 1L, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "admin@magnavolt.ae", true, "$2a$11$qD9/N2o5mE5rL5wL5a5a5uQ5a5a5a5a5a5a5a5a5a5a5a5a5a5a5a", "Admin", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "admin" });

            migrationBuilder.InsertData(
                table: "customers",
                columns: new[] { "id", "company_id", "created_at", "email", "first_name", "last_name", "phone", "updated_at" },
                values: new object[,]
                {
                    { 1L, 1L, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "r.almaktoum@hyatt-dubai.ae", "Rashid", "Al-Maktoum", "+971 4 317 1234", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 2L, 2L, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "j.smith@abc-laundry.ae", "Johnathan", "Smith", "+971509876543", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "equipment",
                columns: new[] { "id", "brand", "company_id", "created_at", "equipment_type", "location_notes", "model", "serial_number", "updated_at" },
                values: new object[,]
                {
                    { 1L, "Electrolux Professional", 1L, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Commercial Washer Extractor", "Main Hotel Laundry Room - Bay 2", "WX180", "ELX-2024-99881", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 2L, "Boch", 2L, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Industrial Laundry Boiler", "Boiler Room North", "BLR-500", "BCH-2023-44102", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "customers",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "customers",
                keyColumn: "id",
                keyValue: 2L);

            migrationBuilder.DeleteData(
                table: "equipment",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "equipment",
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
                keyValue: 4L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 5L);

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
                keyValue: 8L);

            migrationBuilder.DeleteData(
                table: "parts",
                keyColumn: "id",
                keyValue: 9L);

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

            migrationBuilder.DeleteData(
                table: "users",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "companies",
                keyColumn: "id",
                keyValue: 1L);

            migrationBuilder.DeleteData(
                table: "companies",
                keyColumn: "id",
                keyValue: 2L);
        }
    }
}
