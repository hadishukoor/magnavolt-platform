using Microsoft.EntityFrameworkCore;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;

namespace Magnavolt.Infrastructure.Data;

public static class ModelBuilderExtensions
{
    public static void SeedInitialData(this ModelBuilder modelBuilder)
    {
        var baseDate = new DateTime(2026, 2, 10, 10, 0, 0, DateTimeKind.Utc);

        // 1. Required System Seed: Master Company Settings (Tenant Entity)
        modelBuilder.Entity<Company>().HasData(
            new Company
            {
                Id = 1,
                CompanyName = "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
                TradeLicenseNumber = "CN-6650361",
                TrnNumber = null,
                Address = "Musaffah 32, Abu Dhabi, United Arab Emirates",
                City = "Abu Dhabi",
                ContactPhone = "+971 55 962 0032",
                ContactEmail = "admin@magnavoltuae.com",
                Website = "magnavoltuae.com",
                LogoUrl = "assets/branding/logos/horizontal/magnavolt-logo-horizontal-dark.png",
                BankName = "RAK Bank",
                BankAccountName = "Magnavolt Technical Services LLC - S.P.C",
                BankAccountNumber = "0393735724001",
                Iban = "AE100400000039375724001",
                BankBranch = "Mussaffah, Abu Dhabi",
                SwiftCode = string.Empty,
                DefaultPaymentTerms = string.Empty,
                DefaultWarrantyDuration = 0,
                DefaultWarrantyUnit = string.Empty,
                DefaultWarrantyDescription = string.Empty,
                DefaultCurrency = "AED",
                DefaultVatRate = 5.00m,
                IsVatEnabledDefault = true,
                DefaultFooterText = "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com",
                QuotationFooterText = "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com",
                InvoiceFooterText = "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Musaffah 32, Abu Dhabi, UAE  |  +971 55 962 0032  |  admin@magnavoltuae.com",
                IsArchived = false,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            }
        );

        // 2. Required System Seed: Staff Members for RBAC & Tenancy
        modelBuilder.Entity<StaffMember>().HasData(
            new StaffMember
            {
                Id = 1,
                StaffName = "Ahmed Rahman",
                PhoneNumber = "+971501112233",
                Expertise = "Senior Technician — Steam Systems",
                Remarks = "Electrolux & Girbau Certified Lead Steam Specialist",
                UserId = null,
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
                UserId = null,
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
                UserId = null,
                IsActive = true,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            }
        );

        // 3. Required Authentication Seed: Admin & Technician Users (BCrypt hash for "admin123")
        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = 1,
                Username = "admin",
                Email = "admin@magnavoltuae.com",
                PasswordHash = "$2a$11$cgKP7K7iU0KlzzHjMcJbSePIwFTJD1b03rLdTPX6PMdtye1ETqM8m",
                Role = "Admin",
                StaffMemberId = null,
                IsActive = true,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new User
            {
                Id = 2,
                Username = "tech.ahmed",
                Email = "ahmed.rahman@magnavoltuae.com",
                PasswordHash = "$2a$11$cgKP7K7iU0KlzzHjMcJbSePIwFTJD1b03rLdTPX6PMdtye1ETqM8m",
                Role = "Technician",
                StaffMemberId = 1,
                IsActive = true,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new User
            {
                Id = 3,
                Username = "tech.saif",
                Email = "mohammed.saif@magnavoltuae.com",
                PasswordHash = "$2a$11$cgKP7K7iU0KlzzHjMcJbSePIwFTJD1b03rLdTPX6PMdtye1ETqM8m",
                Role = "Technician",
                StaffMemberId = 2,
                IsActive = true,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new User
            {
                Id = 4,
                Username = "tech.faisal",
                Email = "faisal.khan@magnavoltuae.com",
                PasswordHash = "$2a$11$cgKP7K7iU0KlzzHjMcJbSePIwFTJD1b03rLdTPX6PMdtye1ETqM8m",
                Role = "Technician",
                StaffMemberId = 3,
                IsActive = true,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            }
        );

        // 4. Required Industrial Spare Parts Master Catalog Seed
        modelBuilder.Entity<Part>().HasData(
            new Part
            {
                Id = 1,
                PartNumber = "SP-MC-001",
                PartName = "Washing Machine Motor Coupling",
                Category = "Mechanical Components",
                Description = "Heavy-duty flexible elastomer motor coupling for commercial washing extractors.",
                StockQuantity = 15,
                MinimumStockQuantity = 3,
                DefaultSellingPrice = 185.00m,
                StockStatus = PartStockStatus.InStock,
                IsActive = true,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Part
            {
                Id = 2,
                PartNumber = "SP-PB-002",
                PartName = "Industrial Pump Bearing",
                Category = "Pumps & Hydraulics",
                Description = "High-speed precision steel ball bearing assembly for industrial circulating pumps.",
                StockQuantity = 10,
                MinimumStockQuantity = 2,
                DefaultSellingPrice = 240.00m,
                StockStatus = PartStockStatus.InStock,
                IsActive = true,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            },
            new Part
            {
                Id = 3,
                PartNumber = "SP-HE-003",
                PartName = "Heating Element 9kW",
                Category = "Heating & Thermal",
                Description = "9kW 3-Phase Incoloy immersion tubular heating element for commercial laundry boilers.",
                StockQuantity = 8,
                MinimumStockQuantity = 2,
                DefaultSellingPrice = 350.00m,
                StockStatus = PartStockStatus.InStock,
                IsActive = true,
                CreatedAt = baseDate,
                UpdatedAt = baseDate
            }
        );
    }
}
