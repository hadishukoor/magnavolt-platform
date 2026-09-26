using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Companies;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class ClientCompanyService : IClientCompanyService
{
    private readonly MagnavoltDbContext _dbContext;

    public ClientCompanyService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<List<ClientCompanyDto>>> GetAllAsync(string? search = null, string? filter = null, CancellationToken cancellationToken = default)
    {
        // Exclude Id == 1 (Master MAGNAVOLT Primary Corporate Entity)
        var query = _dbContext.Companies
            .AsNoTracking()
            .Where(c => c.Id != 1);

        var filterType = (filter ?? "active").Trim().ToLowerInvariant();
        if (filterType == "archived")
        {
            query = query.Where(c => c.IsArchived || !c.Customers.Any(cu => !cu.IsArchived));
        }
        else if (filterType == "all")
        {
            // All client companies (c.Id != 1)
        }
        else // "active" (default)
        {
            query = query.Where(c => !c.IsArchived && c.Customers.Any(cu => !cu.IsArchived));
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(c =>
                c.CompanyName.ToLower().Contains(term) ||
                (c.TradeLicenseNumber != null && c.TradeLicenseNumber.ToLower().Contains(term)) ||
                (c.TrnNumber != null && c.TrnNumber.ToLower().Contains(term)) ||
                (c.City != null && c.City.ToLower().Contains(term)) ||
                (c.ContactPhone != null && c.ContactPhone.ToLower().Contains(term)) ||
                (c.ContactEmail != null && c.ContactEmail.ToLower().Contains(term))
            );
        }

        var list = await query
            .OrderBy(c => c.CompanyName)
            .Select(c => new ClientCompanyDto(
                c.Id,
                c.CompanyName,
                c.TradeLicenseNumber,
                c.TrnNumber,
                c.Address,
                c.City,
                c.ContactPhone,
                c.ContactEmail,
                c.Website,
                c.Customers.Count(cu => !cu.IsArchived),
                _dbContext.CustomerLocations.Count(cl => cl.Customer.CompanyId == c.Id && !cl.IsArchived),
                _dbContext.ServiceRequests.Count(sr => (sr.Customer != null && sr.Customer.CompanyId == c.Id) || (sr.Equipment != null && sr.Equipment.CompanyId == c.Id) || sr.BusinessName == c.CompanyName),
                _dbContext.ServiceRequests.Count(sr => ((sr.Customer != null && sr.Customer.CompanyId == c.Id) || (sr.Equipment != null && sr.Equipment.CompanyId == c.Id) || sr.BusinessName == c.CompanyName) && sr.Status != ServiceRequestStatus.Completed && sr.Status != ServiceRequestStatus.Cancelled),
                c.IsArchived || !c.Customers.Any(cu => !cu.IsArchived),
                c.CreatedAt,
                c.UpdatedAt
            ))
            .ToListAsync(cancellationToken);

        return Result.Success(list);
    }

    public async Task<Result<ClientCompanyDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        if (id == 1)
        {
            return Result.Failure<ClientCompanyDto>(new Error("Company.Invalid", "Master company profile cannot be retrieved via client companies ledger."));
        }

        var c = await _dbContext.Companies
            .AsNoTracking()
            .Include(co => co.Customers)
            .FirstOrDefaultAsync(co => co.Id == id, cancellationToken);

        if (c == null)
        {
            return Result.Failure<ClientCompanyDto>(new Error("Company.NotFound", $"Client company with ID {id} was not found."));
        }

        var ticketsCount = await _dbContext.ServiceRequests
            .CountAsync(sr => (sr.Customer != null && sr.Customer.CompanyId == c.Id) || (sr.Equipment != null && sr.Equipment.CompanyId == c.Id) || sr.BusinessName == c.CompanyName, cancellationToken);
        var activeTicketsCount = await _dbContext.ServiceRequests
            .CountAsync(sr => ((sr.Customer != null && sr.Customer.CompanyId == c.Id) || (sr.Equipment != null && sr.Equipment.CompanyId == c.Id) || sr.BusinessName == c.CompanyName) && sr.Status != ServiceRequestStatus.Completed && sr.Status != ServiceRequestStatus.Cancelled, cancellationToken);
        var facilitiesCount = await _dbContext.CustomerLocations
            .CountAsync(cl => cl.Customer.CompanyId == c.Id && !cl.IsArchived, cancellationToken);

        var dto = new ClientCompanyDto(
            c.Id,
            c.CompanyName,
            c.TradeLicenseNumber,
            c.TrnNumber,
            c.Address,
            c.City,
            c.ContactPhone,
            c.ContactEmail,
            c.Website,
            c.Customers.Count(cu => !cu.IsArchived),
            facilitiesCount,
            ticketsCount,
            activeTicketsCount,
            c.IsArchived || !c.Customers.Any(cu => !cu.IsArchived),
            c.CreatedAt,
            c.UpdatedAt
        );

        return Result.Success(dto);
    }

    public async Task<Result<CorporateAccountProfileDto>> GetProfileAsync(long id, CancellationToken cancellationToken = default)
    {
        if (id == 1)
        {
            return Result.Failure<CorporateAccountProfileDto>(new Error("Company.Invalid", "Master company profile cannot be retrieved via corporate accounts ledger."));
        }

        var c = await _dbContext.Companies
            .AsNoTracking()
            .FirstOrDefaultAsync(co => co.Id == id, cancellationToken);

        if (c == null)
        {
            return Result.Failure<CorporateAccountProfileDto>(new Error("Company.NotFound", $"Corporate client company with ID {id} was not found."));
        }

        var contacts = await _dbContext.Customers
            .AsNoTracking()
            .Where(cu => cu.CompanyId == id)
            .OrderBy(cu => cu.IsArchived)
            .ThenBy(cu => cu.FirstName)
            .ThenBy(cu => cu.LastName)
            .Select(cu => new CorporateContactDto(
                cu.Id,
                (cu.FirstName + " " + cu.LastName).Trim(),
                cu.Email,
                cu.Phone,
                cu.IsArchived
            ))
            .ToListAsync(cancellationToken);

        var facilities = await _dbContext.CustomerLocations
            .AsNoTracking()
            .Where(cl => cl.Customer.CompanyId == id && !cl.IsArchived)
            .OrderByDescending(cl => cl.IsPrimary)
            .ThenBy(cl => cl.LocationName)
            .Select(cl => new CorporateFacilityDto(
                cl.Id,
                cl.CustomerId,
                cl.LocationName,
                cl.Address,
                cl.Area,
                cl.City,
                cl.IsPrimary,
                cl.ContactPerson,
                cl.ContactPhone
            ))
            .ToListAsync(cancellationToken);

        var recentJobs = await _dbContext.ServiceRequests
            .AsNoTracking()
            .Where(sr => (sr.Customer != null && sr.Customer.CompanyId == id) || (sr.Equipment != null && sr.Equipment.CompanyId == id) || sr.BusinessName == c.CompanyName)
            .OrderByDescending(sr => sr.CreatedAt)
            .Take(25)
            .Select(sr => new CorporateServiceJobDto(
                sr.Id,
                sr.ReferenceCode,
                sr.Equipment != null ? (sr.Equipment.Brand + " " + sr.Equipment.Model) : (sr.EquipmentType + " " + sr.EquipmentModel),
                sr.ProblemDescription,
                sr.Status.ToString(),
                sr.CreatedAt
            ))
            .ToListAsync(cancellationToken);

        var totalJobs = await _dbContext.ServiceRequests
            .CountAsync(sr => (sr.Customer != null && sr.Customer.CompanyId == id) || (sr.Equipment != null && sr.Equipment.CompanyId == id) || sr.BusinessName == c.CompanyName, cancellationToken);
        var activeJobs = await _dbContext.ServiceRequests
            .CountAsync(sr => ((sr.Customer != null && sr.Customer.CompanyId == id) || (sr.Equipment != null && sr.Equipment.CompanyId == id) || sr.BusinessName == c.CompanyName) && sr.Status != ServiceRequestStatus.Completed && sr.Status != ServiceRequestStatus.Cancelled, cancellationToken);
        var completedJobs = await _dbContext.ServiceRequests
            .CountAsync(sr => ((sr.Customer != null && sr.Customer.CompanyId == id) || (sr.Equipment != null && sr.Equipment.CompanyId == id) || sr.BusinessName == c.CompanyName) && sr.Status == ServiceRequestStatus.Completed, cancellationToken);

        var quotations = await _dbContext.Quotations
            .AsNoTracking()
            .Where(q => q.Customer != null && q.Customer.CompanyId == id)
            .OrderByDescending(q => q.CreatedAt)
            .Take(25)
            .Select(q => new CorporateQuotationDto(
                q.Id,
                q.QuotationNumber,
                q.QuotationType.ToString(),
                q.GrandTotal,
                q.CurrencyCode,
                q.Status.ToString(),
                q.CreatedAt
            ))
            .ToListAsync(cancellationToken);

        var invoices = await _dbContext.Invoices
            .AsNoTracking()
            .Where(inv => inv.CompanyId == id || (inv.Customer != null && inv.Customer.CompanyId == id))
            .OrderByDescending(inv => inv.IssuedAt)
            .Take(25)
            .Select(inv => new CorporateInvoiceDto(
                inv.Id,
                inv.InvoiceNumber,
                inv.InvoiceType.ToString(),
                inv.GrandTotal,
                inv.AmountPaid,
                inv.BalanceDue,
                inv.Status.ToString(),
                inv.IssuedAt
            ))
            .ToListAsync(cancellationToken);

        var invoiceTotals = await _dbContext.Invoices
            .AsNoTracking()
            .Where(inv => (inv.CompanyId == id || (inv.Customer != null && inv.Customer.CompanyId == id)) && inv.Status != Magnavolt.Core.Enums.InvoiceStatus.Cancelled)
            .GroupBy(inv => 1)
            .Select(g => new
            {
                TotalInvoiced = g.Sum(x => x.GrandTotal),
                TotalBalanceDue = g.Sum(x => x.BalanceDue)
            })
            .FirstOrDefaultAsync(cancellationToken);

        var profile = new CorporateAccountProfileDto(
            c.Id,
            c.CompanyName,
            c.TradeLicenseNumber,
            c.TrnNumber,
            c.Address,
            c.City,
            c.ContactPhone,
            c.ContactEmail,
            c.Website,
            contacts.Count(cu => !cu.IsArchived),
            facilities.Count,
            totalJobs,
            activeJobs,
            completedJobs,
            invoiceTotals?.TotalInvoiced ?? 0m,
            invoiceTotals?.TotalBalanceDue ?? 0m,
            c.IsArchived || !contacts.Any(cu => !cu.IsArchived),
            contacts,
            facilities,
            recentJobs,
            quotations,
            invoices,
            c.CreatedAt,
            c.UpdatedAt
        );

        return Result.Success(profile);
    }

    public async Task<Result<ClientCompanyDto>> CreateAsync(CreateClientCompanyDto dto, CancellationToken cancellationToken = default)
    {
        var company = new Company
        {
            CompanyName = dto.CompanyName.Trim(),
            TradeLicenseNumber = dto.TradeLicenseNumber?.Trim() ?? string.Empty,
            TrnNumber = dto.TrnNumber?.Trim(),
            Address = dto.Address?.Trim() ?? string.Empty,
            City = dto.City?.Trim() ?? "Abu Dhabi",
            ContactPhone = dto.ContactPhone?.Trim() ?? string.Empty,
            ContactEmail = dto.ContactEmail?.Trim() ?? string.Empty,
            Website = dto.Website?.Trim() ?? string.Empty,
            IsArchived = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.Companies.Add(company);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(company.Id, cancellationToken);
    }

    public async Task<Result<ClientCompanyDto>> UpdateAsync(long id, UpdateClientCompanyDto dto, CancellationToken cancellationToken = default)
    {
        if (id == 1)
        {
            return Result.Failure<ClientCompanyDto>(new Error("Company.Invalid", "Master company profile cannot be modified via client company endpoints."));
        }

        var company = await _dbContext.Companies.FirstOrDefaultAsync(c => c.Id == id && !c.IsArchived, cancellationToken);
        if (company == null)
        {
            return Result.Failure<ClientCompanyDto>(new Error("Company.NotFound", $"Client company with ID {id} was not found."));
        }

        company.CompanyName = dto.CompanyName.Trim();
        if (dto.TradeLicenseNumber != null) company.TradeLicenseNumber = dto.TradeLicenseNumber.Trim();
        if (dto.TrnNumber != null) company.TrnNumber = dto.TrnNumber.Trim();
        if (dto.Address != null) company.Address = dto.Address.Trim();
        if (dto.City != null) company.City = dto.City.Trim();
        if (dto.ContactPhone != null) company.ContactPhone = dto.ContactPhone.Trim();
        if (dto.ContactEmail != null) company.ContactEmail = dto.ContactEmail.Trim();
        if (dto.Website != null) company.Website = dto.Website.Trim();
        company.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(company.Id, cancellationToken);
    }

    public async Task<Result<bool>> DeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        if (id == 1)
        {
            return Result.Failure<bool>(new Error("Company.Invalid", "Master company profile cannot be deleted."));
        }

        var company = await _dbContext.Companies.FirstOrDefaultAsync(c => c.Id == id && !c.IsArchived, cancellationToken);
        if (company == null)
        {
            return Result.Failure<bool>(new Error("Company.NotFound", $"Client company with ID {id} was not found."));
        }

        company.IsArchived = true;
        company.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success(true);
    }
}
