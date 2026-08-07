using Microsoft.EntityFrameworkCore;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;

namespace Magnavolt.Infrastructure.Data;

public static class ModelBuilderExtensions
{
    public static void SeedInitialData(this ModelBuilder modelBuilder)
    {
        // 1. Seed Initial Admin User (Password: admin123)
        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = 1,
                Username = "admin",
                Email = "admin@magnavolt.ae",
                PasswordHash = "$2a$11$cgKP7K7iU0KlzzHjMcJbSePIwFTJD1b03rLdTPX6PMdtye1ETqM8m", // Valid BCrypt hash of "admin123"
                Role = "Admin",
                IsActive = true,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        // 2. Seed 1 Sample Client Company
        modelBuilder.Entity<Company>().HasData(
            new Company
            {
                Id = 1,
                CompanyName = "Grand Hyatt Dubai Laundry Operations",
                TradeLicenseNumber = "TL-DXB-987654",
                TrnNumber = "100234567800003",
                Address = "Riyadh Street, Oud Metha, Dubai, UAE",
                City = "Dubai",
                IsArchived = false,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        // 3. Seed 1 Sample Customer Contact
        modelBuilder.Entity<Customer>().HasData(
            new Customer
            {
                Id = 1,
                FirstName = "Rashid",
                LastName = "Al-Maktoum",
                Email = "r.almaktoum@hyatt-dubai.ae",
                Phone = "+971 4 317 1234",
                CompanyId = 1,
                IsArchived = false,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        // 4. Seed 1 Sample Equipment Unit
        modelBuilder.Entity<Equipment>().HasData(
            new Equipment
            {
                Id = 1,
                CompanyId = 1,
                EquipmentType = "Commercial Washer Extractor",
                Brand = "Electrolux Professional",
                Model = "WX180",
                SerialNumber = "ELX-2024-99881",
                LocationNotes = "Main Hotel Laundry Room - Bay 2",
                IsArchived = false,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        // 5. Seed 3 Staff Directory Technicians
        modelBuilder.Entity<StaffMember>().HasData(
            new StaffMember
            {
                Id = 1,
                StaffName = "Tariq Al-Mansoori",
                PhoneNumber = "+971 50 111 2233",
                Expertise = "Commercial Laundry Machinery Lead",
                IsActive = true
            },
            new StaffMember
            {
                Id = 2,
                StaffName = "Vikram Patel",
                PhoneNumber = "+971 50 222 3344",
                Expertise = "Electrical & Control Systems Specialist",
                IsActive = true
            },
            new StaffMember
            {
                Id = 3,
                StaffName = "Hassan Raza",
                PhoneNumber = "+971 50 333 4455",
                Expertise = "Steam Boiler & Hydraulic Technician",
                IsActive = true
            }
        );

        // 6. Seed 15 Spare Parts Catalog Records
        modelBuilder.Entity<Part>().HasData(
            new Part { Id = 1, PartNumber = "PRT-ELX-001", PartName = "Electrolux Washer Door Seal Gasket 28kg", Category = "Washer Parts", PriceAed = 350.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 2, PartNumber = "PRT-ELX-002", PartName = "Electrolux Drain Valve Assembly 3 Inch", Category = "Washer Parts", PriceAed = 780.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 3, PartNumber = "PRT-ELX-003", PartName = "Electrolux Inverter Motor Control Board 5.5kW", Category = "Electronics", PriceAed = 2450.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 4, PartNumber = "PRT-GRB-004", PartName = "Girbau HS-6028 Water Inlet Solenoid Valve", Category = "Valves & Piping", PriceAed = 420.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 5, PartNumber = "PRT-GRB-005", PartName = "Girbau Industrial Ironer Heating Element 12kW", Category = "Ironer Parts", PriceAed = 1850.00m, StockStatus = PartStockStatus.OnOrder, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 6, PartNumber = "PRT-PRM-006", PartName = "Primus T24 Tumble Dryer Lint Screen Filter", Category = "Dryer Parts", PriceAed = 290.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 7, PartNumber = "PRT-PRM-007", PartName = "Primus High-Temperature Dryer Drive Belt 1850mm", Category = "Belts & Drive", PriceAed = 195.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 8, PartNumber = "PRT-LAP-008", PartName = "Lapauw Ironer Nomex Padding Felt Roller Wrap", Category = "Ironer Supplies", PriceAed = 3200.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 9, PartNumber = "PRT-LAV-009", PartName = "Lavamac Heavy Duty Bearing Kit & Shaft Seal", Category = "Mechanical", PriceAed = 1450.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 10, PartNumber = "PRT-KAN-010", PartName = "Kannegiesser Folding Machine Photocell Sensor", Category = "Sensors & Switches", PriceAed = 650.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 11, PartNumber = "PRT-CHI-011", PartName = "Chicago Ironer Steam Trap Repair Kit 1/2 Inch", Category = "Steam Fittings", PriceAed = 380.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 12, PartNumber = "PRT-JEN-012", PartName = "Jensen Tunnel Washer Perforated Drum Seal Ring", Category = "Washer Parts", PriceAed = 4100.00m, StockStatus = PartStockStatus.OnOrder, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 13, PartNumber = "PRT-GEN-013", PartName = "Universal Commercial Steam Hose 1/2 Inch 2 Meters", Category = "Hoses & Fittings", PriceAed = 260.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 14, PartNumber = "PRT-GEN-014", PartName = "Industrial Laundry Chemical Injection Pump Tube", Category = "Dosing Systems", PriceAed = 180.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 15, PartNumber = "PRT-GEN-015", PartName = "Digital Temperature Thermostat Controller 230V", Category = "Electronics", PriceAed = 520.00m, StockStatus = PartStockStatus.InStock, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
        );
    }
}
