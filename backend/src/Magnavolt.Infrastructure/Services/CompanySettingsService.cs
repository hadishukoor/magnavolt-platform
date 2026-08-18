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

    public CompanySettingsService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<CompanySettingsDto>> GetSettingsAsync(CancellationToken cancellationToken = default)
    {
        var company = await _dbContext.Companies.FirstOrDefaultAsync(c => c.Id == 1, cancellationToken)
            ?? await _dbContext.Companies.FirstOrDefaultAsync(cancellationToken);

        if (company == null)
        {
            company = new Company { Id = 1 };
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
        company.TradeLicenseNumber = request.TradeLicenseNumber;
        company.TrnNumber = request.TrnNumber;
        company.Address = request.Address;
        company.City = !string.IsNullOrWhiteSpace(request.City) ? request.City : "Dubai";
        company.ContactPhone = !string.IsNullOrWhiteSpace(request.ContactPhone) ? request.ContactPhone : company.ContactPhone;
        company.ContactEmail = !string.IsNullOrWhiteSpace(request.ContactEmail) ? request.ContactEmail : company.ContactEmail;
        company.Website = !string.IsNullOrWhiteSpace(request.Website) ? request.Website : company.Website;
        company.LogoUrl = !string.IsNullOrWhiteSpace(request.LogoUrl) ? request.LogoUrl : company.LogoUrl;

        company.BankName = !string.IsNullOrWhiteSpace(request.BankName) ? request.BankName : company.BankName;
        company.BankAccountName = !string.IsNullOrWhiteSpace(request.BankAccountName) ? request.BankAccountName : company.BankAccountName;
        company.Iban = !string.IsNullOrWhiteSpace(request.Iban) ? request.Iban : company.Iban;
        company.SwiftCode = !string.IsNullOrWhiteSpace(request.SwiftCode) ? request.SwiftCode : company.SwiftCode;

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
            PerformedByUserId = 1,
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
            TradeLicenseNumber = company.TradeLicenseNumber ?? "CN-1092834",
            TrnNumber = company.TrnNumber ?? "100492817200003",
            Address = company.Address ?? "P.O. Box 94821, Dubai & Abu Dhabi",
            City = company.City ?? "Dubai",
            ContactPhone = company.ContactPhone ?? "+971 4 888 9900",
            ContactEmail = company.ContactEmail ?? "info@magnavolt.ae",
            Website = company.Website ?? "www.magnavolt.ae",
            LogoUrl = company.LogoUrl ?? "assets/logo/primary/primary.png",

            BankName = company.BankName ?? "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)",
            BankAccountName = company.BankAccountName ?? "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            Iban = company.Iban ?? "AE48 0260 0000 1234 5678 901",
            SwiftCode = company.SwiftCode ?? "CBDUAE2X",

            DefaultPaymentTerms = company.DefaultPaymentTerms ?? "Net 30 Days",
            DefaultWarrantyDuration = company.DefaultWarrantyDuration > 0 ? company.DefaultWarrantyDuration : 90,
            DefaultWarrantyUnit = company.DefaultWarrantyUnit ?? "Days",
            DefaultWarrantyDescription = company.DefaultWarrantyDescription ?? "Commercial warranty on OEM spare parts & workmanship",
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
