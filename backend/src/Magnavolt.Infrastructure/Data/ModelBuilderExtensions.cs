using Microsoft.EntityFrameworkCore;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;

namespace Magnavolt.Infrastructure.Data;

public static class ModelBuilderExtensions
{
    public static void SeedInitialData(this ModelBuilder modelBuilder)
    {
        var baseDate = new DateTime(2026, 2, 10, 10, 0, 0, DateTimeKind.Utc);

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
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            }
        );

        // 2. Seed 5 Realistic Demo Companies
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
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Company
            {
                Id = 2,
                CompanyName = "ABC Industrial Laundry LLC",
                TrnNumber = "100384756200003",
                TradeLicenseNumber = "CN-9823741",
                Address = "Jebel Ali Industrial Area 1, Dubai, UAE",
                City = "Dubai",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Company
            {
                Id = 3,
                CompanyName = "Dubai Manufacturing LLC",
                TrnNumber = "100475869300003",
                TradeLicenseNumber = "CN-4482910",
                Address = "Al Quoz Industrial Area 3, Dubai, UAE",
                City = "Dubai",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Company
            {
                Id = 4,
                CompanyName = "Gulf Technical Services",
                TrnNumber = "100566970400003",
                TradeLicenseNumber = "CN-8819203",
                Address = "Industrial Area 11, Sharjah, UAE",
                City = "Sharjah",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Company
            {
                Id = 5,
                CompanyName = "Emirates Food Processing LLC",
                TrnNumber = "100657081500003",
                TradeLicenseNumber = "CN-3391024",
                Address = "Mussafah Industrial City, Abu Dhabi, UAE",
                City = "Abu Dhabi",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            }
        );

        // 3. Seed 5 Customer Profiles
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
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Customer
            {
                Id = 2,
                CompanyId = 2,
                FirstName = "Johnathan",
                LastName = "Smith",
                Phone = "+971509876543",
                Email = "j.smith@abc-laundry.ae",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Customer
            {
                Id = 3,
                CompanyId = 3,
                FirstName = "Mohammed",
                LastName = "Al-Hassan",
                Phone = "+971554321098",
                Email = "m.hassan@dubaimanufacturing.ae",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Customer
            {
                Id = 4,
                CompanyId = 4,
                FirstName = "Ahmed",
                LastName = "Mansoor",
                Phone = "+971526543210",
                Email = "ahmed@gulftech.ae",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Customer
            {
                Id = 5,
                CompanyId = 5,
                FirstName = "Faisal",
                LastName = "Al-Zahrani",
                Phone = "+971503210987",
                Email = "faisal@emiratesfood.ae",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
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
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Equipment
            {
                Id = 2,
                CompanyId = 2,
                EquipmentType = "Industrial Laundry Boiler",
                Brand = "Boch",
                Model = "BLR-500",
                SerialNumber = "BCH-2023-44102",
                LocationNotes = "Boiler Room North",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Equipment
            {
                Id = 3,
                CompanyId = 3,
                EquipmentType = "Drive Motor Assembly",
                Brand = "Siemens",
                Model = "1LE1001",
                SerialNumber = "SIE-2025-99214",
                LocationNotes = "Production Line 2 Motor Housing",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Equipment
            {
                Id = 4,
                CompanyId = 4,
                EquipmentType = "Centrifugal Pump",
                Brand = "Grundfos",
                Model = "CR-45",
                SerialNumber = "GRN-2024-77301",
                LocationNotes = "Primary Cooling Loop",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Equipment
            {
                Id = 5,
                CompanyId = 5,
                EquipmentType = "Frequency Drive System",
                Brand = "ABB",
                Model = "ACS-580",
                SerialNumber = "ABB-2025-33419",
                LocationNotes = "Main Processing Plant Panel 3",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            }
        );

        // 5. Seed Staff Directory Members (Technicians)
        modelBuilder.Entity<StaffMember>().HasData(
            new StaffMember
            {
                Id = 1,
                StaffName = "Ahmed Rahman",
                PhoneNumber = "+971501112233",
                Expertise = "Senior Technician — Steam Systems",
                Remarks = "Electrolux & Girbau Certified Lead Steam Specialist",
                IsActive = true,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new StaffMember
            {
                Id = 2,
                StaffName = "Mohammed Saif",
                PhoneNumber = "+971554445566",
                Expertise = "Electrical Technician — Motors & Drives",
                Remarks = "Siemens & ABB Motors Specialist",
                IsActive = true,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new StaffMember
            {
                Id = 3,
                StaffName = "Faisal Khan",
                PhoneNumber = "+971527778899",
                Expertise = "Mechanical Technician — Pumps & Machinery",
                Remarks = "Grundfos & Industrial Hydraulics Specialist",
                IsActive = true,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            }
        );

        // 6. Seed 7 Service Request Scenarios
        modelBuilder.Entity<ServiceRequest>().HasData(
            new ServiceRequest
            {
                Id = 1,
                ReferenceCode = "SR-2026-0001",
                CustomerId = 2,
                EquipmentId = 2,
                Priority = ServicePriority.Normal,
                Status = ServiceRequestStatus.PendingReview,
                PreferredVisitDate = baseDate.AddDays(2),
                ProblemDescription = "Steam valve actuator showing intermittent pressure drop during peak cycle.",
                CreatedAt = baseDate.AddMinutes(10),
                UpdatedAt = baseDate.AddMinutes(10)
            },
            new ServiceRequest
            {
                Id = 2,
                ReferenceCode = "SR-2026-0002",
                CustomerId = 1,
                EquipmentId = 1,
                AssignedStaffMemberId = 1,
                Priority = ServicePriority.High,
                Status = ServiceRequestStatus.InspectionRequired,
                PreferredVisitDate = baseDate.AddDays(1),
                ProblemDescription = "Electrolux washer drum motor emitting high-pitch friction noise on spin cycle.",
                CreatedAt = baseDate.AddMinutes(20),
                UpdatedAt = baseDate.AddMinutes(30)
            },
            new ServiceRequest
            {
                Id = 3,
                ReferenceCode = "SR-2026-0003",
                CustomerId = 3,
                EquipmentId = 3,
                AssignedStaffMemberId = 2,
                Priority = ServicePriority.High,
                Status = ServiceRequestStatus.Quoted,
                PreferredVisitDate = baseDate.AddHours(-5),
                ProblemDescription = "Drive motor shaft bearing shows excessive wear and abnormal vibration under load.",
                DiagnosticFindings = "Drive motor shaft bearing shows excessive wear and abnormal vibration.",
                RecommendedScope = "Replace motor drive bearing, inspect coupling alignment, and recalibrate frequency drive.",
                EstimatedLaborHours = 4.00m,
                DiagnosedAt = baseDate.AddHours(-1),
                CreatedAt = baseDate.AddHours(-6),
                UpdatedAt = baseDate.AddHours(-1)
            },
            new ServiceRequest
            {
                Id = 4,
                ReferenceCode = "SR-2026-0004",
                CustomerId = 4,
                EquipmentId = 4,
                AssignedStaffMemberId = 3,
                Priority = ServicePriority.Normal,
                Status = ServiceRequestStatus.Quoted,
                PreferredVisitDate = baseDate.AddHours(-12),
                ProblemDescription = "Centrifugal pump mechanical seal leaking cooling fluid.",
                DiagnosticFindings = "Pump mechanical seal degraded due to thermal cycling.",
                RecommendedScope = "Replace mechanical seal kit, flush pump casing, and test pressure.",
                EstimatedLaborHours = 3.50m,
                DiagnosedAt = baseDate.AddHours(-8),
                CreatedAt = baseDate.AddHours(-14),
                UpdatedAt = baseDate.AddHours(-8)
            },
            new ServiceRequest
            {
                Id = 5,
                ReferenceCode = "SR-2026-0005",
                CustomerId = 5,
                EquipmentId = 5,
                AssignedStaffMemberId = 2,
                Priority = ServicePriority.Emergency,
                Status = ServiceRequestStatus.InProgress,
                PreferredVisitDate = baseDate.AddDays(-1),
                ProblemDescription = "Frequency drive tripping main breaker under heavy conveyor load.",
                DiagnosticFindings = "VFD power module phase imbalance causing breaker trip.",
                RecommendedScope = "Replace ABB frequency drive module and recalibrate system.",
                EstimatedLaborHours = 5.00m,
                DiagnosedAt = baseDate.AddDays(-1).AddHours(2),
                CreatedAt = baseDate.AddDays(-1),
                UpdatedAt = baseDate.AddHours(-2)
            },
            new ServiceRequest
            {
                Id = 6,
                ReferenceCode = "SR-2026-0006",
                CustomerId = 1,
                EquipmentId = 1,
                AssignedStaffMemberId = 1,
                Priority = ServicePriority.High,
                Status = ServiceRequestStatus.Completed,
                PreferredVisitDate = baseDate.AddDays(-3),
                ProblemDescription = "Washer main drum shaft seal replacement and water valve overhaul.",
                DiagnosticFindings = "Shaft seal severely cracked causing water leak.",
                RecommendedScope = "Replace main shaft seal, replace solenoid valve, full spin test.",
                EstimatedLaborHours = 4.50m,
                DiagnosedAt = baseDate.AddDays(-3).AddHours(3),
                ClosedAt = baseDate.AddDays(-2),
                CreatedAt = baseDate.AddDays(-3),
                UpdatedAt = baseDate.AddDays(-2)
            },
            new ServiceRequest
            {
                Id = 7,
                ReferenceCode = "SR-2026-0007",
                CustomerId = 2,
                EquipmentId = 2,
                Priority = ServicePriority.Normal,
                Status = ServiceRequestStatus.OnHold,
                PreferredVisitDate = baseDate.AddDays(-4),
                ProblemDescription = "Routine inspection request put on hold pending customer facility expansion.",
                CreatedAt = baseDate.AddDays(-4),
                UpdatedAt = baseDate.AddDays(-4)
            }
        );

        // 7. Seed Quotations (QT-2026-0001 to QT-2026-0003)
        modelBuilder.Entity<Quotation>().HasData(
            new Quotation
            {
                Id = 1,
                QuotationNumber = "QT-2026-0001",
                ServiceRequestId = 4,
                Status = QuotationStatus.Sent,
                CurrencyCode = "AED",
                Subtotal = 1800.00m,
                GrandTotal = 1800.00m,
                ValidUntil = baseDate.AddDays(30),
                PaymentTerms = "Net 30 Days",
                WarrantyDuration = 90,
                WarrantyUnit = "Days",
                WarrantyDescription = "Commercial warranty on Grundfos pump parts & labor",
                ScopeSummary = "Centrifugal Pump Mechanical Seal Kit & Pressure Testing",
                PreparedByStaffId = 3,
                CreatedAt = baseDate.AddHours(-6),
                UpdatedAt = baseDate.AddHours(-6)
            },
            new Quotation
            {
                Id = 2,
                QuotationNumber = "QT-2026-0002",
                ServiceRequestId = 5,
                Status = QuotationStatus.Approved,
                CurrencyCode = "AED",
                Subtotal = 4500.00m,
                GrandTotal = 4500.00m,
                ValidUntil = baseDate.AddDays(30),
                PaymentTerms = "Net 30 Days",
                WarrantyDuration = 90,
                WarrantyUnit = "Days",
                WarrantyDescription = "Full warranty on ABB VFD module & installation",
                ScopeSummary = "Emergency Frequency Drive System Overhaul & Recalibration",
                PreparedByStaffId = 2,
                ApprovedByStaffId = 1,
                CreatedAt = baseDate.AddDays(-1).AddHours(4),
                UpdatedAt = baseDate.AddHours(-5)
            },
            new Quotation
            {
                Id = 3,
                QuotationNumber = "QT-2026-0003",
                ServiceRequestId = 6,
                Status = QuotationStatus.Approved,
                CurrencyCode = "AED",
                Subtotal = 3200.00m,
                GrandTotal = 3200.00m,
                ValidUntil = baseDate.AddDays(30),
                PaymentTerms = "Net 30 Days",
                WarrantyDuration = 90,
                WarrantyUnit = "Days",
                WarrantyDescription = "Warranty on Electrolux shaft seal & valve rebuild",
                ScopeSummary = "Electrolux Washer Main Drum Shaft Seal Replacement & Water Valve Overhaul",
                PreparedByStaffId = 1,
                ApprovedByStaffId = 1,
                CreatedAt = baseDate.AddDays(-3).AddHours(5),
                UpdatedAt = baseDate.AddDays(-2).AddHours(-4)
            }
        );

        // 8. Seed Quotation Items
        modelBuilder.Entity<QuotationItem>().HasData(
            new QuotationItem { Id = 1, QuotationId = 1, ItemDescription = "Grundfos Centrifugal Pump Mechanical Seal Kit", Quantity = 1, UnitPrice = 1200.00m, TotalPrice = 1200.00m },
            new QuotationItem { Id = 2, QuotationId = 1, ItemDescription = "Technician Service Labor & Pressure Testing", Quantity = 1, UnitPrice = 600.00m, TotalPrice = 600.00m },

            new QuotationItem { Id = 3, QuotationId = 2, ItemDescription = "ABB Inverter Frequency Drive Power Module 5.5kW", Quantity = 1, UnitPrice = 3500.00m, TotalPrice = 3500.00m },
            new QuotationItem { Id = 4, QuotationId = 2, ItemDescription = "Emergency System Recalibration & Diagnostics Labor", Quantity = 1, UnitPrice = 1000.00m, TotalPrice = 1000.00m },

            new QuotationItem { Id = 5, QuotationId = 3, ItemDescription = "Electrolux Heavy Duty Shaft Seal & Bearing Housing Set", Quantity = 1, UnitPrice = 2200.00m, TotalPrice = 2200.00m },
            new QuotationItem { Id = 6, QuotationId = 3, ItemDescription = "Washer Overhaul & High-Speed Spin Testing Labor", Quantity = 1, UnitPrice = 1000.00m, TotalPrice = 1000.00m }
        );

        // 9. Seed Invoices (INV-2026-0001 & INV-2026-0002)
        modelBuilder.Entity<Invoice>().HasData(
            new Invoice
            {
                Id = 1,
                InvoiceNumber = "INV-2026-0001",
                QuotationId = 2,
                Status = InvoiceStatus.PartiallyPaid,
                PaymentTerms = "Net 30 Days",
                CurrencyCode = "AED",
                Subtotal = 4500.00m,
                GrandTotal = 4500.00m,
                AmountPaid = 2000.00m,
                BalanceDue = 2500.00m,
                IssuedAt = baseDate.AddHours(-4),
                DueDate = baseDate.AddDays(26),
                WarrantyDuration = 90,
                WarrantyUnit = "Days",
                WarrantyDescription = "Full warranty on ABB VFD module & installation",
                ScopeSummary = "Emergency Frequency Drive System Overhaul & Recalibration",
                PreparedByStaffId = 2,
                ApprovedByStaffId = 1,
                CreatedAt = baseDate.AddHours(-4)
            },
            new Invoice
            {
                Id = 2,
                InvoiceNumber = "INV-2026-0002",
                QuotationId = 3,
                Status = InvoiceStatus.Paid,
                PaymentTerms = "Net 30 Days",
                CurrencyCode = "AED",
                Subtotal = 3200.00m,
                GrandTotal = 3200.00m,
                AmountPaid = 3200.00m,
                BalanceDue = 0.00m,
                IssuedAt = baseDate.AddDays(-2).AddHours(-3),
                DueDate = baseDate.AddDays(28),
                WarrantyDuration = 90,
                WarrantyUnit = "Days",
                WarrantyDescription = "Warranty on Electrolux shaft seal & valve rebuild",
                ScopeSummary = "Electrolux Washer Main Drum Shaft Seal Replacement & Water Valve Overhaul",
                PreparedByStaffId = 1,
                ApprovedByStaffId = 1,
                CreatedAt = baseDate.AddDays(-2).AddHours(-3)
            }
        );

        // 10. Seed Invoice Items
        modelBuilder.Entity<InvoiceItem>().HasData(
            new InvoiceItem { Id = 1, InvoiceId = 1, ItemDescription = "ABB Inverter Frequency Drive Power Module 5.5kW", Quantity = 1, UnitPrice = 3500.00m, TotalPrice = 3500.00m },
            new InvoiceItem { Id = 2, InvoiceId = 1, ItemDescription = "Emergency System Recalibration & Diagnostics Labor", Quantity = 1, UnitPrice = 1000.00m, TotalPrice = 1000.00m },

            new InvoiceItem { Id = 3, InvoiceId = 2, ItemDescription = "Electrolux Heavy Duty Shaft Seal & Bearing Housing Set", Quantity = 1, UnitPrice = 2200.00m, TotalPrice = 2200.00m },
            new InvoiceItem { Id = 4, InvoiceId = 2, ItemDescription = "Washer Overhaul & High-Speed Spin Testing Labor", Quantity = 1, UnitPrice = 1000.00m, TotalPrice = 1000.00m }
        );

        // 11. Seed Invoice Payments
        modelBuilder.Entity<InvoicePayment>().HasData(
            new InvoicePayment
            {
                Id = 1,
                InvoiceId = 1,
                Amount = 2000.00m,
                PaymentDate = baseDate.AddHours(-3),
                PaymentMethod = "Bank Transfer",
                PaymentReference = "FT-2026-9921",
                Notes = "Advance deposit payment received via Emirates NBD transfer.",
                CreatedAt = baseDate.AddHours(-3)
            },
            new InvoicePayment
            {
                Id = 2,
                InvoiceId = 2,
                Amount = 1500.00m,
                PaymentDate = baseDate.AddDays(-2).AddHours(-1),
                PaymentMethod = "Bank Transfer",
                PaymentReference = "FT-2026-8812",
                Notes = "Part payment received via Mashreq Bank.",
                CreatedAt = baseDate.AddDays(-2).AddHours(-1)
            },
            new InvoicePayment
            {
                Id = 3,
                InvoiceId = 2,
                Amount = 1700.00m,
                PaymentDate = baseDate.AddDays(-2),
                PaymentMethod = "Corporate Cheque",
                PaymentReference = "CHQ-001928",
                Notes = "Final clearance cheque payment confirmed.",
                CreatedAt = baseDate.AddDays(-2)
            }
        );

        // 12. Seed Equipment Service History Record for Completed SR-06
        modelBuilder.Entity<EquipmentServiceHistory>().HasData(
            new EquipmentServiceHistory
            {
                Id = 1,
                EquipmentId = 1,
                ServiceRequestId = 6,
                PerformedByUserId = 1,
                VisitDate = baseDate.AddDays(-2),
                WorkSummary = "Completed Electrolux washer main drum shaft seal replacement and water valve overhaul. Machine tested on 1400 RPM spin cycle with 0 vibration."
            }
        );

        // 13. Seed Master Spare Parts Catalog Records (15 Records)
        modelBuilder.Entity<Part>().HasData(
            new Part { Id = 1, PartNumber = "PRT-ELX-001", PartName = "Electrolux Washer Door Seal Gasket 28kg", Category = "Washer Parts", Description = "Heavy-duty rubber door seal gasket.", StockQuantity = 15, MinimumStockQuantity = 5, DefaultSellingPrice = 350.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 2, PartNumber = "PRT-ELX-002", PartName = "Electrolux Drain Valve Assembly 3 Inch", Category = "Washer Parts", Description = "3-inch motorized drain valve.", StockQuantity = 8, MinimumStockQuantity = 3, DefaultSellingPrice = 780.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 3, PartNumber = "PRT-ELX-003", PartName = "Electrolux Inverter Motor Control Board 5.5kW", Category = "Electronics", Description = "5.5kW variable frequency drive board.", StockQuantity = 4, MinimumStockQuantity = 2, DefaultSellingPrice = 2450.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 4, PartNumber = "PRT-GRB-004", PartName = "Girbau HS-6028 Water Inlet Solenoid Valve", Category = "Valves & Piping", Description = "Dual inlet water solenoid valve.", StockQuantity = 20, MinimumStockQuantity = 5, DefaultSellingPrice = 420.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 5, PartNumber = "PRT-GRB-005", PartName = "Girbau Industrial Ironer Heating Element 12kW", Category = "Ironer Parts", Description = "12kW electric heating element bar.", StockQuantity = 0, MinimumStockQuantity = 2, DefaultSellingPrice = 1850.00m, StockStatus = PartStockStatus.OnOrder, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 6, PartNumber = "PRT-PRM-006", PartName = "Primus T24 Tumble Dryer Lint Screen Filter", Category = "Dryer Parts", Description = "Stainless steel mesh lint filter.", StockQuantity = 12, MinimumStockQuantity = 4, DefaultSellingPrice = 290.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 7, PartNumber = "PRT-PRM-007", PartName = "Primus High-Temperature Dryer Drive Belt 1850mm", Category = "Belts & Drive", Description = "Heat-resistant v-belt 1850mm.", StockQuantity = 10, MinimumStockQuantity = 3, DefaultSellingPrice = 195.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 8, PartNumber = "PRT-LAP-008", PartName = "Lapauw Ironer Nomex Padding Felt Roller Wrap", Category = "Ironer Supplies", Description = "High-temp Nomex felt wrap roll.", StockQuantity = 3, MinimumStockQuantity = 1, DefaultSellingPrice = 3200.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 9, PartNumber = "PRT-LAV-009", PartName = "Lavamac Heavy Duty Bearing Kit & Shaft Seal", Category = "Mechanical", Description = "Complete main shaft bearing housing set.", StockQuantity = 5, MinimumStockQuantity = 2, DefaultSellingPrice = 1450.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 10, PartNumber = "PRT-KAN-010", PartName = "Kannegiesser Folding Machine Photocell Sensor", Category = "Sensors & Switches", Description = "Infrared item detection sensor.", StockQuantity = 7, MinimumStockQuantity = 2, DefaultSellingPrice = 650.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 11, PartNumber = "PRT-CHI-011", PartName = "Chicago Ironer Steam Trap Repair Kit 1/2 Inch", Category = "Steam Fittings", Description = "Thermostatic steam trap internal kit.", StockQuantity = 14, MinimumStockQuantity = 5, DefaultSellingPrice = 380.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 12, PartNumber = "PRT-JEN-012", PartName = "Jensen Tunnel Washer Perforated Drum Seal Ring", Category = "Washer Parts", Description = "Heavy industrial drum seal ring.", StockQuantity = 0, MinimumStockQuantity = 1, DefaultSellingPrice = 4100.00m, StockStatus = PartStockStatus.OnOrder, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 13, PartNumber = "PRT-GEN-013", PartName = "Universal Commercial Steam Hose 1/2 Inch 2 Meters", Category = "Hoses & Fittings", Description = "Flexible braided stainless steam hose.", StockQuantity = 18, MinimumStockQuantity = 5, DefaultSellingPrice = 260.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 14, PartNumber = "PRT-GEN-014", PartName = "Industrial Laundry Chemical Injection Pump Tube", Category = "Dosing Systems", Description = "Peristaltic chemical dosing tube.", StockQuantity = 25, MinimumStockQuantity = 10, DefaultSellingPrice = 180.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate },
            new Part { Id = 15, PartNumber = "PRT-GEN-015", PartName = "Digital Temperature Thermostat Controller 230V", Category = "Electronics", Description = "Microprocessor temperature controller module.", StockQuantity = 9, MinimumStockQuantity = 3, DefaultSellingPrice = 520.00m, StockStatus = PartStockStatus.InStock, IsActive = true, CreatedAt = baseDate, UpdatedAt = baseDate }
        );

        // 14. Seed Spare Parts Orders (PO-2026-0001 to PO-2026-0006)
        modelBuilder.Entity<SparePartsOrder>().HasData(
            new SparePartsOrder
            {
                Id = 1,
                OrderReference = "PO-2026-0001",
                Source = "Public Website",
                CustomerId = 1,
                CompanyId = 1,
                CustomerName = "Rashid Al-Maktoum",
                CustomerEmail = "r.maktoum@grandhyattdubai.ae",
                CustomerPhone = "+971501234567",
                CompanyName = "Grand Hyatt Dubai Laundry Operations",
                DeliveryAddress = "Riyadh Street, Oud Metha",
                City = "Dubai",
                DeliveryArea = "Oud Metha",
                Status = SparePartsOrderStatus.New,
                PaymentStatus = SparePartsPaymentStatus.Pending,
                Subtotal = 700.00m,
                DiscountAmount = 0.00m,
                TotalAmount = 700.00m,
                AmountReceived = 0.00m,
                BalanceDue = 700.00m,
                CreatedAt = baseDate.AddMinutes(5),
                UpdatedAt = baseDate.AddMinutes(5)
            },
            new SparePartsOrder
            {
                Id = 2,
                OrderReference = "PO-2026-0002",
                Source = "Public Website",
                CustomerId = 2,
                CompanyId = 2,
                CustomerName = "Johnathan Smith",
                CustomerEmail = "j.smith@abc-laundry.ae",
                CustomerPhone = "+971509876543",
                CompanyName = "ABC Industrial Laundry LLC",
                DeliveryAddress = "Jebel Ali Industrial Area 1",
                City = "Dubai",
                DeliveryArea = "Jebel Ali",
                Status = SparePartsOrderStatus.Confirmed,
                PaymentStatus = SparePartsPaymentStatus.Pending,
                Subtotal = 1560.00m,
                DiscountAmount = 0.00m,
                TotalAmount = 1560.00m,
                AmountReceived = 0.00m,
                BalanceDue = 1560.00m,
                CreatedAt = baseDate.AddHours(-2),
                UpdatedAt = baseDate.AddHours(-1)
            },
            new SparePartsOrder
            {
                Id = 3,
                OrderReference = "PO-2026-0003",
                Source = "Public Website",
                CustomerId = 3,
                CompanyId = 3,
                CustomerName = "Mohammed Al-Hassan",
                CustomerEmail = "m.hassan@dubaimanufacturing.ae",
                CustomerPhone = "+971554321098",
                CompanyName = "Dubai Manufacturing LLC",
                DeliveryAddress = "Al Quoz Industrial Area 3",
                City = "Dubai",
                DeliveryArea = "Al Quoz",
                Status = SparePartsOrderStatus.Processing,
                PaymentStatus = SparePartsPaymentStatus.PartiallyPaid,
                Subtotal = 2450.00m,
                DiscountAmount = 0.00m,
                TotalAmount = 2450.00m,
                AmountReceived = 1000.00m,
                BalanceDue = 1450.00m,
                CreatedAt = baseDate.AddHours(-5),
                UpdatedAt = baseDate.AddHours(-3)
            },
            new SparePartsOrder
            {
                Id = 4,
                OrderReference = "PO-2026-0004",
                Source = "Public Website",
                CustomerId = 4,
                CompanyId = 4,
                CustomerName = "Ahmed Mansoor",
                CustomerEmail = "ahmed@gulftech.ae",
                CustomerPhone = "+971526543210",
                CompanyName = "Gulf Technical Services",
                DeliveryAddress = "Industrial Area 11",
                City = "Sharjah",
                DeliveryArea = "Industrial Area",
                Status = SparePartsOrderStatus.ReadyToShip,
                PaymentStatus = SparePartsPaymentStatus.Paid,
                Subtotal = 1850.00m,
                DiscountAmount = 0.00m,
                TotalAmount = 1850.00m,
                AmountReceived = 1850.00m,
                BalanceDue = 0.00m,
                CreatedAt = baseDate.AddDays(-1),
                UpdatedAt = baseDate.AddHours(-4)
            },
            new SparePartsOrder
            {
                Id = 5,
                OrderReference = "PO-2026-0005",
                Source = "Public Website",
                CustomerId = 5,
                CompanyId = 5,
                CustomerName = "Faisal Al-Zahrani",
                CustomerEmail = "faisal@emiratesfood.ae",
                CustomerPhone = "+971503210987",
                CompanyName = "Emirates Food Processing LLC",
                DeliveryAddress = "Mussafah Industrial City",
                City = "Abu Dhabi",
                DeliveryArea = "Mussafah",
                Status = SparePartsOrderStatus.Shipped,
                PaymentStatus = SparePartsPaymentStatus.Paid,
                Subtotal = 3200.00m,
                DiscountAmount = 0.00m,
                TotalAmount = 3200.00m,
                AmountReceived = 3200.00m,
                BalanceDue = 0.00m,
                CreatedAt = baseDate.AddDays(-2),
                UpdatedAt = baseDate.AddDays(-1)
            },
            new SparePartsOrder
            {
                Id = 6,
                OrderReference = "PO-2026-0006",
                Source = "Public Website",
                CustomerId = 1,
                CompanyId = 1,
                CustomerName = "Rashid Al-Maktoum",
                CustomerEmail = "r.maktoum@grandhyattdubai.ae",
                CustomerPhone = "+971501234567",
                CompanyName = "Grand Hyatt Dubai Laundry Operations",
                DeliveryAddress = "Riyadh Street, Oud Metha",
                City = "Dubai",
                DeliveryArea = "Oud Metha",
                Status = SparePartsOrderStatus.Delivered,
                PaymentStatus = SparePartsPaymentStatus.Paid,
                Subtotal = 1450.00m,
                DiscountAmount = 0.00m,
                TotalAmount = 1450.00m,
                AmountReceived = 1450.00m,
                BalanceDue = 0.00m,
                CreatedAt = baseDate.AddDays(-3),
                UpdatedAt = baseDate.AddDays(-2)
            }
        );

        // 15. Seed Spare Parts Order Items
        modelBuilder.Entity<SparePartsOrderItem>().HasData(
            new SparePartsOrderItem { Id = 1, SparePartsOrderId = 1, PartId = 1, PartName = "Electrolux Washer Door Seal Gasket 28kg", PartNumber = "PRT-ELX-001", Quantity = 2, UnitPrice = 350.00m, LineTotal = 700.00m },

            new SparePartsOrderItem { Id = 2, SparePartsOrderId = 2, PartId = 2, PartName = "Electrolux Drain Valve Assembly 3 Inch", PartNumber = "PRT-ELX-002", Quantity = 2, UnitPrice = 780.00m, LineTotal = 1560.00m },

            new SparePartsOrderItem { Id = 3, SparePartsOrderId = 3, PartId = 3, PartName = "Electrolux Inverter Motor Control Board 5.5kW", PartNumber = "PRT-ELX-003", Quantity = 1, UnitPrice = 2450.00m, LineTotal = 2450.00m },

            new SparePartsOrderItem { Id = 4, SparePartsOrderId = 4, PartId = 5, PartName = "Girbau Industrial Ironer Heating Element 12kW", PartNumber = "PRT-GRB-005", Quantity = 1, UnitPrice = 1850.00m, LineTotal = 1850.00m },

            new SparePartsOrderItem { Id = 5, SparePartsOrderId = 5, PartId = 8, PartName = "Lapauw Ironer Nomex Padding Felt Roller Wrap", PartNumber = "PRT-LAP-008", Quantity = 1, UnitPrice = 3200.00m, LineTotal = 3200.00m },

            new SparePartsOrderItem { Id = 6, SparePartsOrderId = 6, PartId = 9, PartName = "Lavamac Heavy Duty Bearing Kit & Shaft Seal", PartNumber = "PRT-LAV-009", Quantity = 1, UnitPrice = 1450.00m, LineTotal = 1450.00m }
        );

        // 16. Seed Spare Parts Order Payments
        modelBuilder.Entity<SparePartsOrderPayment>().HasData(
            new SparePartsOrderPayment { Id = 1, SparePartsOrderId = 3, Amount = 1000.00m, PaymentDate = baseDate.AddHours(-3), PaymentMethod = "Credit Card", PaymentReference = "CC-99201", Notes = "Advance partial online card payment.", CreatedAt = baseDate.AddHours(-3) },
            new SparePartsOrderPayment { Id = 2, SparePartsOrderId = 4, Amount = 1850.00m, PaymentDate = baseDate.AddHours(-4), PaymentMethod = "Bank Transfer", PaymentReference = "FT-2026-7731", Notes = "Full payment confirmed via bank transfer.", CreatedAt = baseDate.AddHours(-4) },
            new SparePartsOrderPayment { Id = 3, SparePartsOrderId = 5, Amount = 3200.00m, PaymentDate = baseDate.AddDays(-1), PaymentMethod = "Bank Transfer", PaymentReference = "FT-2026-6620", Notes = "Full invoice payment settled.", CreatedAt = baseDate.AddDays(-1) },
            new SparePartsOrderPayment { Id = 4, SparePartsOrderId = 6, Amount = 1450.00m, PaymentDate = baseDate.AddDays(-2), PaymentMethod = "Cash on Delivery", PaymentReference = "COD-2026-110", Notes = "Cash received upon delivery at site.", CreatedAt = baseDate.AddDays(-2) }
        );

        // 17. Seed Admin Demo Notifications
        modelBuilder.Entity<Notification>().HasData(
            new Notification
            {
                Id = 1,
                RecipientUserId = 1,
                Type = "NewServiceRequest",
                Title = "NEW SERVICE REQUEST",
                Message = "SR-2026-0001 — ABC Industrial Laundry LLC",
                ReferenceType = "ServiceRequest",
                ReferenceId = 1,
                IsRead = false,
                CreatedAt = baseDate.AddMinutes(10)
            },
            new Notification
            {
                Id = 2,
                RecipientUserId = 1,
                Type = "NewServiceRequest",
                Title = "NEW SERVICE REQUEST",
                Message = "SR-2026-0002 — Grand Hyatt Dubai Laundry Operations",
                ReferenceType = "ServiceRequest",
                ReferenceId = 2,
                IsRead = false,
                CreatedAt = baseDate.AddMinutes(20)
            },
            new Notification
            {
                Id = 3,
                RecipientUserId = 1,
                Type = "NewSparePartsOrder",
                Title = "NEW SPARE PARTS ORDER",
                Message = "PO-2026-0001 — Grand Hyatt Dubai Laundry Operations",
                ReferenceType = "SparePartsOrder",
                ReferenceId = 1,
                IsRead = false,
                CreatedAt = baseDate.AddMinutes(5)
            },
            new Notification
            {
                Id = 4,
                RecipientUserId = 1,
                Type = "NewSparePartsOrder",
                Title = "NEW SPARE PARTS ORDER",
                Message = "PO-2026-0002 — ABC Industrial Laundry LLC",
                ReferenceType = "SparePartsOrder",
                ReferenceId = 2,
                IsRead = true,
                ReadAt = baseDate.AddHours(-1),
                CreatedAt = baseDate.AddHours(-2)
            }
        );

        // 18. Seed Commercial System Audit Event Logs
        modelBuilder.Entity<AuditLog>().HasData(
            new AuditLog { Id = 1, EntityName = "ServiceRequest", EntityId = 1, Action = "Public inquiry submitted SR-2026-0001 for ABC Industrial Laundry LLC", PerformedByUserId = 1, CreatedAt = baseDate.AddMinutes(10) },
            new AuditLog { Id = 2, EntityName = "ServiceRequest", EntityId = 2, Action = "Assigned Lead Service Engineer Ahmed Rahman to ticket SR-2026-0002", PerformedByUserId = 1, CreatedAt = baseDate.AddMinutes(30) },
            new AuditLog { Id = 3, EntityName = "Quotation", EntityId = 2, Action = "Issued commercial quotation QT-2026-0002 for AED 4,500.00", PerformedByUserId = 1, CreatedAt = baseDate.AddDays(-1).AddHours(4) },
            new AuditLog { Id = 4, EntityName = "Quotation", EntityId = 2, Action = "Client approved quotation QT-2026-0002; status set to Approved", PerformedByUserId = 1, CreatedAt = baseDate.AddHours(-5) },
            new AuditLog { Id = 5, EntityName = "Invoice", EntityId = 1, Action = "Generated billing invoice INV-2026-0001 for AED 4,500.00", PerformedByUserId = 1, CreatedAt = baseDate.AddHours(-4) },
            new AuditLog { Id = 6, EntityName = "Invoice", EntityId = 1, Action = "Partial payment of AED 2,000.00 received for INV-2026-0001", PerformedByUserId = 1, CreatedAt = baseDate.AddHours(-3) },
            new AuditLog { Id = 7, EntityName = "Invoice", EntityId = 2, Action = "Payment confirmed for invoice INV-2026-0002; status updated to Paid", PerformedByUserId = 1, CreatedAt = baseDate.AddDays(-2) }
        );
    }
}
