using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Company;
using Magnavolt.Core.Entities;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class CompanySettingsService : ICompanySettingsService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;

    public CompanySettingsService(
        MagnavoltDbContext dbContext,
        ICurrentUserService currentUserService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
    }

    public async Task<Result<CompanySettingsDto>> GetSettingsAsync(CancellationToken cancellationToken = default)
    {
        var company = await _dbContext.Companies.FirstOrDefaultAsync(c => c.Id == 1, cancellationToken)
            ?? await _dbContext.Companies.FirstOrDefaultAsync(cancellationToken);

        if (company == null)
        {
            company = new Company
            {
                Id = 1,
                CompanyName = "MAGNAVOLT Technical Services L.L.C - S.P.C",
                TradeLicenseNumber = "CN-6650361",
                TrnNumber = null,
                Address = "Musaffah 32, Abu Dhabi, United Arab Emirates",
                City = "Abu Dhabi",
                ContactPhone = "+971 55 962 0032",
                ContactEmail = "admin@magnavoltuae.com",
                Website = "https://magnavoltuae.com",
                DefaultCurrency = "AED",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            _dbContext.Companies.Add(company);
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        return Result.Success(MapToDto(company));
    }

    public async Task<Result<CompanySettingsDto>> UpdateSettingsAsync(CompanySettingsDto request, CancellationToken cancellationToken = default)
    {
        var company = await _dbContext.Companies.FirstOrDefaultAsync(c => c.Id == 1, cancellationToken)
            ?? await _dbContext.Companies.FirstOrDefaultAsync(cancellationToken);

        if (company == null)
        {
            company = new Company { Id = 1 };
            _dbContext.Companies.Add(company);
        }

        // Update fields
        company.CompanyName = !string.IsNullOrWhiteSpace(request.CompanyName) ? request.CompanyName : company.CompanyName;
        company.TradeLicenseNumber = !string.IsNullOrWhiteSpace(request.TradeLicenseNumber) ? request.TradeLicenseNumber.Trim() : company.TradeLicenseNumber;
        company.TrnNumber = !string.IsNullOrWhiteSpace(request.TrnNumber) ? request.TrnNumber.Trim() : null;
        company.Address = request.Address;
        company.City = !string.IsNullOrWhiteSpace(request.City) ? request.City : "Dubai";
        company.ContactPhone = !string.IsNullOrWhiteSpace(request.ContactPhone) ? request.ContactPhone : company.ContactPhone;
        company.ContactEmail = !string.IsNullOrWhiteSpace(request.ContactEmail) ? request.ContactEmail : company.ContactEmail;
        company.Website = !string.IsNullOrWhiteSpace(request.Website) ? request.Website : company.Website;
        company.LogoUrl = !string.IsNullOrWhiteSpace(request.LogoUrl) ? request.LogoUrl : company.LogoUrl;

        company.BankName = !string.IsNullOrWhiteSpace(request.BankName) ? request.BankName : company.BankName;
        company.BankAccountName = !string.IsNullOrWhiteSpace(request.BankAccountName) ? request.BankAccountName : company.BankAccountName;
        company.BankAccountNumber = !string.IsNullOrWhiteSpace(request.BankAccountNumber) ? request.BankAccountNumber : company.BankAccountNumber;
        company.Iban = !string.IsNullOrWhiteSpace(request.Iban) ? request.Iban : company.Iban;
        company.BankBranch = !string.IsNullOrWhiteSpace(request.BankBranch) ? request.BankBranch : company.BankBranch;
        company.SwiftCode = request.SwiftCode ?? string.Empty;

        company.DefaultPaymentTerms = !string.IsNullOrWhiteSpace(request.DefaultPaymentTerms) ? request.DefaultPaymentTerms : company.DefaultPaymentTerms;
        company.DefaultWarrantyDuration = request.DefaultWarrantyDuration > 0 ? request.DefaultWarrantyDuration : company.DefaultWarrantyDuration;
        company.DefaultWarrantyUnit = !string.IsNullOrWhiteSpace(request.DefaultWarrantyUnit) ? request.DefaultWarrantyUnit : company.DefaultWarrantyUnit;
        company.DefaultWarrantyDescription = !string.IsNullOrWhiteSpace(request.DefaultWarrantyDescription) ? request.DefaultWarrantyDescription : company.DefaultWarrantyDescription;
        company.DefaultCurrency = !string.IsNullOrWhiteSpace(request.DefaultCurrency) ? request.DefaultCurrency : company.DefaultCurrency;
        company.DefaultFooterText = !string.IsNullOrWhiteSpace(request.DefaultFooterText) ? request.DefaultFooterText : company.DefaultFooterText;
        company.QuotationFooterText = !string.IsNullOrWhiteSpace(request.QuotationFooterText) ? request.QuotationFooterText : company.QuotationFooterText;
        company.InvoiceFooterText = !string.IsNullOrWhiteSpace(request.InvoiceFooterText) ? request.InvoiceFooterText : company.InvoiceFooterText;

        // Management & Document Identity
        company.OwnerName = request.OwnerName?.Trim();
        company.OwnerDesignation = !string.IsNullOrWhiteSpace(request.OwnerDesignation) ? request.OwnerDesignation.Trim() : "Managing Director / Owner";
        company.ManagerName = request.ManagerName?.Trim();
        company.ManagerDesignation = !string.IsNullOrWhiteSpace(request.ManagerDesignation) ? request.ManagerDesignation.Trim() : "Operations Director / General Manager";
        company.DocumentSignatory = !string.IsNullOrWhiteSpace(request.DocumentSignatory) ? request.DocumentSignatory.Trim() : "Owner";

        company.UpdatedAt = DateTime.UtcNow;

        // Log Audit Event
        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "CompanySettings",
            EntityId = company.Id,
            Action = $"Master Company Settings, Management Identity & Banking details updated by Administrator ({request.CompanyName}).",
            PerformedByUserId = _currentUserService.UserId,
            CreatedAt = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(company));
    }

    private static CompanySettingsDto MapToDto(Company company)
    {
        return new CompanySettingsDto
        {
            Id = company.Id,
            CompanyName = company.CompanyName,
            TradeLicenseNumber = company.TradeLicenseNumber ?? "CN-6650361",
            TrnNumber = company.TrnNumber ?? "",
            Address = company.Address ?? "Musaffah 32, Abu Dhabi, United Arab Emirates",
            City = company.City ?? "Abu Dhabi",
            ContactPhone = company.ContactPhone ?? "+971 55 962 0032",
            ContactEmail = company.ContactEmail ?? "admin@magnavoltuae.com",
            Website = company.Website ?? "magnavoltuae.com",
            LogoUrl = company.LogoUrl ?? "assets/branding/logos/horizontal/magnavolt-logo-horizontal-dark.png",

            BankName = company.BankName ?? "RAK Bank",
            BankAccountName = company.BankAccountName ?? "Magnavolt Technical Services LLC - S.P.C",
            BankAccountNumber = company.BankAccountNumber ?? "0393735724001",
            Iban = company.Iban ?? "AE100400000039375724001",
            BankBranch = company.BankBranch ?? "Mussaffah, Abu Dhabi",
            SwiftCode = company.SwiftCode ?? string.Empty,

            DefaultPaymentTerms = company.DefaultPaymentTerms ?? string.Empty,
            DefaultWarrantyDuration = company.DefaultWarrantyDuration,
            DefaultWarrantyUnit = company.DefaultWarrantyUnit ?? string.Empty,
            DefaultWarrantyDescription = company.DefaultWarrantyDescription ?? string.Empty,
            DefaultCurrency = company.DefaultCurrency ?? "AED",
            DefaultFooterText = company.DefaultFooterText ?? "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE",
            QuotationFooterText = company.QuotationFooterText ?? "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Quotation  |  P.O. Box 94821, Dubai, UAE",
            InvoiceFooterText = company.InvoiceFooterText ?? "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Tax Invoice  |  P.O. Box 94821, Dubai, UAE",

            OwnerName = company.OwnerName,
            OwnerDesignation = company.OwnerDesignation ?? "Managing Director / Owner",
            ManagerName = company.ManagerName,
            ManagerDesignation = company.ManagerDesignation ?? "Operations Director / General Manager",
            DocumentSignatory = company.DocumentSignatory ?? "Owner"
        };
    }
}
