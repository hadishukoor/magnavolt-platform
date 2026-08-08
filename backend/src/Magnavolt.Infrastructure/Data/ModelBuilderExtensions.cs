using Microsoft.EntityFrameworkCore;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;

namespace Magnavolt.Infrastructure.Data;

public static class ModelBuilderExtensions
{
    public static void SeedInitialData(this ModelBuilder modelBuilder)
    {
        // 1. Seed Initial Admin User (BCrypt hash for "admin123")
        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = 1,
                Username = "admin",
                Email = "admin@magnavolt.ae",
                PasswordHash = "$2a$11$cgKP7K7iU0KlzzHjMcJbSePIwFTJD1b03rLdTPX6PMdtye1ETqM8m",
                Role = "Admin",
                IsActive = true,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        // 2. Seed 2 Company Accounts
        modelBuilder.Entity<Company>().HasData(
            new Company
            {
                Id = 1,
                CompanyName = "Grand Hyatt Dubai Laundry Operations",
                TrnNumber = "100293847500003",
                TradeLicenseNumber = "CN-1092834",
                Address = "Riyadh Street, Oud Metha, Dubai, UAE",
                City = "Dubai",
                IsArchived = false,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Company
            {
                Id = 2,
                CompanyName = "Emirates Linen Services LLC",
                TrnNumber = "100384756200003",
                TradeLicenseNumber = "CN-9823741",
                Address = "Jebel Ali Industrial Area 1, Dubai, UAE",
                City = "Dubai",
                IsArchived = false,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        // 3. Seed 2 Customer Profiles
        modelBuilder.Entity<Customer>().HasData(
            new Customer
            {
                Id = 1,
                CompanyId = 1,
                FirstName = "Rashid",
                LastName = "Al-Maktoum",
                Phone = "+971501234567",
                Email = "r.maktoum@grandhyattdubai.ae",
                IsArchived = false,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Customer
            {
                Id = 2,
                CompanyId = 2,
                FirstName = "Tariq",
                LastName = "Mansoor",
                Phone = "+971559876543",
                Email = "tariq.m@emirateslinen.ae",
                IsArchived = false,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        // 4. Seed Registered Equipment Fleet Units
        modelBuilder.Entity<Equipment>().HasData(
            new Equipment
            {
                Id = 1,
                CompanyId = 1,
                EquipmentType = "Washer-Extractor 28kg",
                Brand = "Electrolux Professional",
                Model = "WX-628",
                SerialNumber = "ELX-2024-88391",
                LocationNotes = "Main Laundry Room - Bay 1",
                IsArchived = false,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Equipment
            {
                Id = 2,
                CompanyId = 2,
                EquipmentType = "Flatwork Ironer 3.2M",
                Brand = "Girbau",
                Model = "PB-3221",
                SerialNumber = "GRB-2023-11029",
                LocationNotes = "Finishing Floor - Line A",
                IsArchived = false,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        // 5. Seed 2 Service Request Lifecycle Job Tickets
        modelBuilder.Entity<ServiceRequest>().HasData(
            new ServiceRequest
            {
                Id = 1,
                ReferenceCode = "SR-2026-0001",
                CustomerId = 1,
                EquipmentId = 1,
                Priority = ServicePriority.High,
                Status = ServiceRequestStatus.Completed,
                PreferredVisitDate = new DateTime(2026, 1, 10, 9, 0, 0, DateTimeKind.Utc),
                ProblemDescription = "Electrolux washer door seal leaking water heavily during main wash cycle.",
                ClosedAt = new DateTime(2026, 1, 12, 16, 30, 0, DateTimeKind.Utc),
                CreatedAt = new DateTime(2026, 1, 5, 10, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 12, 16, 30, 0, DateTimeKind.Utc)
            },
            new ServiceRequest
            {
                Id = 2,
                ReferenceCode = "SR-2026-0002",
                CustomerId = 1,
                EquipmentId = 1,
                Priority = ServicePriority.Emergency,
                Status = ServiceRequestStatus.InspectionRequired,
                PreferredVisitDate = new DateTime(2026, 2, 1, 11, 0, 0, DateTimeKind.Utc),
                ProblemDescription = "Main drum motor tripping circuit breaker on high-speed spin cycle.",
                ClosedAt = null,
                CreatedAt = new DateTime(2026, 1, 28, 14, 15, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 1, 28, 14, 15, 0, DateTimeKind.Utc)
            }
        );

        // 6. Seed Staff Directory Members
        modelBuilder.Entity<StaffMember>().HasData(
            new StaffMember { Id = 1, StaffName = "Tariq Al-Mansoori", PhoneNumber = "+971501112233", Expertise = "Lead Engineering Specialist", Remarks = "Electrolux & Girbau Certified Lead Engineer", IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new StaffMember { Id = 2, StaffName = "Ahmed Hassan", PhoneNumber = "+971554445566", Expertise = "Senior Laundry Systems Specialist", Remarks = "Washer-Extractor & Drive Systems Engineer", IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new StaffMember { Id = 3, StaffName = "Rashid Khan", PhoneNumber = "+971527778899", Expertise = "Steam & Ironer Controls Specialist", Remarks = "Flatwork Ironers & Boiler Controls Specialist", IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
        );

        // 7. Seed 15 Spare Parts Catalog Records
        modelBuilder.Entity<Part>().HasData(
            new Part { Id = 1, PartNumber = "PRT-ELX-001", PartName = "Electrolux Washer Door Seal Gasket 28kg", Category = "Washer Parts", Description = "Heavy-duty rubber door seal gasket.", StockQuantity = 15, MinimumStockQuantity = 5, DefaultSellingPrice = 350.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 2, PartNumber = "PRT-ELX-002", PartName = "Electrolux Drain Valve Assembly 3 Inch", Category = "Washer Parts", Description = "3-inch motorized drain valve.", StockQuantity = 8, MinimumStockQuantity = 3, DefaultSellingPrice = 780.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 3, PartNumber = "PRT-ELX-003", PartName = "Electrolux Inverter Motor Control Board 5.5kW", Category = "Electronics", Description = "5.5kW variable frequency drive board.", StockQuantity = 4, MinimumStockQuantity = 2, DefaultSellingPrice = 2450.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 4, PartNumber = "PRT-GRB-004", PartName = "Girbau HS-6028 Water Inlet Solenoid Valve", Category = "Valves & Piping", Description = "Dual inlet water solenoid valve.", StockQuantity = 20, MinimumStockQuantity = 5, DefaultSellingPrice = 420.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 5, PartNumber = "PRT-GRB-005", PartName = "Girbau Industrial Ironer Heating Element 12kW", Category = "Ironer Parts", Description = "12kW electric heating element bar.", StockQuantity = 0, MinimumStockQuantity = 2, DefaultSellingPrice = 1850.00m, StockStatus = PartStockStatus.OnOrder, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 6, PartNumber = "PRT-PRM-006", PartName = "Primus T24 Tumble Dryer Lint Screen Filter", Category = "Dryer Parts", Description = "Stainless steel mesh lint filter.", StockQuantity = 12, MinimumStockQuantity = 4, DefaultSellingPrice = 290.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 7, PartNumber = "PRT-PRM-007", PartName = "Primus High-Temperature Dryer Drive Belt 1850mm", Category = "Belts & Drive", Description = "Heat-resistant v-belt 1850mm.", StockQuantity = 10, MinimumStockQuantity = 3, DefaultSellingPrice = 195.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 8, PartNumber = "PRT-LAP-008", PartName = "Lapauw Ironer Nomex Padding Felt Roller Wrap", Category = "Ironer Supplies", Description = "High-temp Nomex felt wrap roll.", StockQuantity = 3, MinimumStockQuantity = 1, DefaultSellingPrice = 3200.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 9, PartNumber = "PRT-LAV-009", PartName = "Lavamac Heavy Duty Bearing Kit & Shaft Seal", Category = "Mechanical", Description = "Complete main shaft bearing housing set.", StockQuantity = 5, MinimumStockQuantity = 2, DefaultSellingPrice = 1450.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 10, PartNumber = "PRT-KAN-010", PartName = "Kannegiesser Folding Machine Photocell Sensor", Category = "Sensors & Switches", Description = "Infrared item detection sensor.", StockQuantity = 7, MinimumStockQuantity = 2, DefaultSellingPrice = 650.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 11, PartNumber = "PRT-CHI-011", PartName = "Chicago Ironer Steam Trap Repair Kit 1/2 Inch", Category = "Steam Fittings", Description = "Thermostatic steam trap internal kit.", StockQuantity = 14, MinimumStockQuantity = 5, DefaultSellingPrice = 380.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 12, PartNumber = "PRT-JEN-012", PartName = "Jensen Tunnel Washer Perforated Drum Seal Ring", Category = "Washer Parts", Description = "Heavy industrial drum seal ring.", StockQuantity = 0, MinimumStockQuantity = 1, DefaultSellingPrice = 4100.00m, StockStatus = PartStockStatus.OnOrder, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 13, PartNumber = "PRT-GEN-013", PartName = "Universal Commercial Steam Hose 1/2 Inch 2 Meters", Category = "Hoses & Fittings", Description = "Flexible braided stainless steam hose.", StockQuantity = 18, MinimumStockQuantity = 5, DefaultSellingPrice = 260.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 14, PartNumber = "PRT-GEN-014", PartName = "Industrial Laundry Chemical Injection Pump Tube", Category = "Dosing Systems", Description = "Peristaltic chemical dosing tube.", StockQuantity = 25, MinimumStockQuantity = 10, DefaultSellingPrice = 180.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Part { Id = 15, PartNumber = "PRT-GEN-015", PartName = "Digital Temperature Thermostat Controller 230V", Category = "Electronics", Description = "Microprocessor temperature controller module.", StockQuantity = 9, MinimumStockQuantity = 3, DefaultSellingPrice = 520.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc), UpdatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
        );

        // 7. Seed Commercial System Audit Event Logs
        modelBuilder.Entity<AuditLog>().HasData(
            new AuditLog { Id = 1, EntityName = "ServiceRequest", EntityId = 1, Action = "Created emergency service request SR-2026-0001 for Electrolux Washer Extractor bearing inspection", PerformedByUserId = 1, CreatedAt = new DateTime(2026, 1, 5, 10, 0, 0, DateTimeKind.Utc) },
            new AuditLog { Id = 2, EntityName = "ServiceRequest", EntityId = 1, Action = "Assigned Lead Service Engineer Tariq Al-Mansoori to ticket SR-2026-0001", PerformedByUserId = 1, CreatedAt = new DateTime(2026, 1, 5, 11, 30, 0, DateTimeKind.Utc) },
            new AuditLog { Id = 3, EntityName = "Quotation", EntityId = 1, Action = "Issued commercial quotation QT-2026-0001 (Rev 1) for AED 1,850.00", PerformedByUserId = 1, CreatedAt = new DateTime(2026, 1, 6, 14, 15, 0, DateTimeKind.Utc) },
            new AuditLog { Id = 4, EntityName = "Quotation", EntityId = 1, Action = "Client approved quotation QT-2026-0001; status set to Approved", PerformedByUserId = 1, CreatedAt = new DateTime(2026, 1, 8, 9, 45, 0, DateTimeKind.Utc) },
            new AuditLog { Id = 5, EntityName = "Invoice", EntityId = 1, Action = "Generated immutable billing snapshot invoice INV-2026-0001 for AED 1,850.00", PerformedByUserId = 1, CreatedAt = new DateTime(2026, 1, 8, 10, 0, 0, DateTimeKind.Utc) },
            new AuditLog { Id = 6, EntityName = "Invoice", EntityId = 1, Action = "Payment confirmed for invoice INV-2026-0001; payment status updated to Paid", PerformedByUserId = 1, CreatedAt = new DateTime(2026, 1, 12, 16, 30, 0, DateTimeKind.Utc) }
        );
    }
}
