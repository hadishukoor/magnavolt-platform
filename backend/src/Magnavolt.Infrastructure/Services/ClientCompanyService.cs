using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Companies;
using Magnavolt.Core.Entities;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class ClientCompanyService : IClientCompanyService
{
    private readonly MagnavoltDbContext _dbContext;

    public ClientCompanyService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<List<ClientCompanyDto>>> GetAllAsync(string? search = null, CancellationToken cancellationToken = default)
    {
        // Exclude Id == 1 (Master MAGNAVOLT Primary Corporate Entity)
        var query = _dbContext.Companies
            .AsNoTracking()
            .Include(c => c.Customers)
            .Include(c => c.Equipment)
            .Where(c => c.Id != 1 && !c.IsArchived);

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
                c.Equipment.Count(eq => !eq.IsArchived),
                _dbContext.ServiceRequests.Count(sr => (sr.Customer != null && sr.Customer.CompanyId == c.Id) || (sr.Equipment != null && sr.Equipment.CompanyId == c.Id) || sr.BusinessName == c.CompanyName),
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
            .Include(co => co.Equipment)
            .FirstOrDefaultAsync(co => co.Id == id && !co.IsArchived, cancellationToken);

        if (c == null)
        {
            return Result.Failure<ClientCompanyDto>(new Error("Company.NotFound", $"Client company with ID {id} was not found."));
        }

        var ticketsCount = await _dbContext.ServiceRequests
            .CountAsync(sr => (sr.Customer != null && sr.Customer.CompanyId == c.Id) || (sr.Equipment != null && sr.Equipment.CompanyId == c.Id) || sr.BusinessName == c.CompanyName, cancellationToken);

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
            c.Equipment.Count(eq => !eq.IsArchived),
            ticketsCount,
            c.CreatedAt,
            c.UpdatedAt
        );

        return Result.Success(dto);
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
