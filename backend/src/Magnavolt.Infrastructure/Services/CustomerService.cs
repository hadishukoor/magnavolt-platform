using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Customers;
using Magnavolt.Core.Entities;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class CustomerService : ICustomerService
{
    private readonly MagnavoltDbContext _dbContext;

    public CustomerService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<List<CustomerSearchDto>>> SearchClientsAsync(string? query, CancellationToken cancellationToken = default)
    {
        var dbQuery = _dbContext.Customers
            .AsNoTracking()
            .Include(c => c.Company)
            .Include(c => c.Locations.Where(l => !l.IsArchived))
            .Where(c => !c.IsArchived);

        if (!string.IsNullOrWhiteSpace(query))
        {
            var term = query.Trim().ToLower();
            dbQuery = dbQuery.Where(c =>
                c.FirstName.ToLower().Contains(term) ||
                c.LastName.ToLower().Contains(term) ||
                c.Phone.ToLower().Contains(term) ||
                c.Email.ToLower().Contains(term) ||
                (c.Company != null && (
                    c.Company.CompanyName.ToLower().Contains(term) ||
                    (c.Company.TrnNumber != null && c.Company.TrnNumber.ToLower().Contains(term)) ||
                    (c.Company.TradeLicenseNumber != null && c.Company.TradeLicenseNumber.ToLower().Contains(term))
                )) ||
                c.Locations.Any(l =>
                    l.LocationName.ToLower().Contains(term) ||
                    l.Address.ToLower().Contains(term) ||
                    (l.Area != null && l.Area.ToLower().Contains(term))
                )
            );
        }

        var results = await dbQuery
            .OrderBy(c => c.Company != null ? c.Company.CompanyName : c.FirstName)
            .ThenBy(c => c.FirstName)
            .Take(100)
            .Select(c => new CustomerSearchDto(
                c.Id,
                c.FirstName,
                c.LastName,
                $"{c.FirstName} {c.LastName}".Trim(),
                c.Email,
                c.Phone,
                c.CompanyId,
                c.Company != null ? c.Company.CompanyName : null,
                c.Company != null ? c.Company.TrnNumber : null,
                c.Locations.Where(l => l.IsPrimary).Select(l => l.Address).FirstOrDefault()
                    ?? (c.Company != null ? c.Company.Address : null),
                c.Locations.Where(l => l.IsPrimary).Select(l => l.Area).FirstOrDefault()
                    ?? (c.Company != null ? c.Company.City : "Dubai"),
                c.Locations.Where(l => l.IsPrimary).Select(l => l.City).FirstOrDefault()
                    ?? (c.Company != null ? c.Company.City : "Dubai"),
                c.Locations.Count,
                c.Locations.Select(l => new CustomerLocationDto(
                    l.Id,
                    l.CustomerId,
                    l.LocationName,
                    l.Address,
                    l.Area,
                    l.City,
                    l.LandmarkNotes,
                    l.MapUrl,
                    l.Latitude,
                    l.Longitude,
                    l.ContactPerson,
                    l.ContactPhone,
                    l.IsPrimary
                )).ToList(),
                c.ServiceRequests.Count,
                c.ServiceRequests.Max(sr => (DateTime?)sr.CreatedAt) ?? c.UpdatedAt
            ))
            .ToListAsync(cancellationToken);

        return Result.Success(results);
    }

    public async Task<Result<CustomerDetailDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var customer = await _dbContext.Customers
            .AsNoTracking()
            .Include(c => c.Company)
            .Include(c => c.Locations.Where(l => !l.IsArchived))
            .FirstOrDefaultAsync(c => c.Id == id && !c.IsArchived, cancellationToken);

        if (customer is null)
        {
            return Result.Failure<CustomerDetailDto>(new Error("Customer.NotFound", $"Customer with ID {id} was not found."));
        }

        var dto = new CustomerDetailDto(
            customer.Id,
            customer.FirstName,
            customer.LastName,
            $"{customer.FirstName} {customer.LastName}".Trim(),
            customer.Email,
            customer.Phone,
            customer.CompanyId,
            customer.Company?.CompanyName,
            customer.Company?.TradeLicenseNumber,
            customer.Company?.TrnNumber,
            customer.Company?.Address,
            customer.Company?.City,
            customer.Company?.ContactPhone,
            customer.Company?.ContactEmail,
            customer.Locations.Where(l => l.IsPrimary).Select(l => l.Address).FirstOrDefault()
                ?? customer.Company?.Address,
            customer.Locations.Where(l => l.IsPrimary).Select(l => l.Area).FirstOrDefault()
                ?? customer.Company?.City ?? "Dubai",
            customer.Locations.Where(l => l.IsPrimary).Select(l => l.City).FirstOrDefault()
                ?? customer.Company?.City ?? "Dubai",
            customer.Locations.Select(l => new CustomerLocationDto(
                l.Id,
                l.CustomerId,
                l.LocationName,
                l.Address,
                l.Area,
                l.City,
                l.LandmarkNotes,
                l.MapUrl,
                l.Latitude,
                l.Longitude,
                l.ContactPerson,
                l.ContactPhone,
                l.IsPrimary
            )).ToList(),
            customer.CreatedAt,
            customer.UpdatedAt
        );

        return Result.Success(dto);
    }

    public async Task<Result<CustomerDetailDto>> QuickCreateAsync(QuickCreateCustomerDto dto, CancellationToken cancellationToken = default)
    {
        // 1. Resolve or Create Company
        Company? company = null;
        if (!string.IsNullOrWhiteSpace(dto.CompanyName))
        {
            var compName = dto.CompanyName.Trim();
            company = await _dbContext.Companies
                .FirstOrDefaultAsync(c => c.CompanyName.ToLower() == compName.ToLower() && !c.IsArchived, cancellationToken);

            if (company is null)
            {
                company = new Company
                {
                    CompanyName = compName,
                    Address = dto.Address ?? "Dubai, UAE",
                    City = dto.City ?? "Dubai",
                    ContactPhone = dto.Phone ?? string.Empty,
                    ContactEmail = dto.Email ?? string.Empty,
                    TrnNumber = dto.TrnNumber,
                    TradeLicenseNumber = dto.TradeLicenseNumber,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                _dbContext.Companies.Add(company);
                await _dbContext.SaveChangesAsync(cancellationToken);
            }
            else if (!string.IsNullOrWhiteSpace(dto.TrnNumber) && string.IsNullOrWhiteSpace(company.TrnNumber))
            {
                company.TrnNumber = dto.TrnNumber;
                company.UpdatedAt = DateTime.UtcNow;
                await _dbContext.SaveChangesAsync(cancellationToken);
            }
        }

        // 2. Parse Contact Person Names
        var rawName = (dto.ContactPerson ?? $"{dto.FirstName} {dto.LastName}".Trim()).Trim();
        if (string.IsNullOrWhiteSpace(rawName))
        {
            rawName = dto.CompanyName ?? "Commercial Client";
        }

        var parts = rawName.Split(' ', 2, StringSplitOptions.RemoveEmptyEntries);
        var firstName = parts.Length > 0 ? parts[0] : "Commercial";
        var lastName = parts.Length > 1 ? parts[1] : "Client";

        // 3. Resolve or Create Customer
        var phoneClean = dto.Phone?.Trim() ?? "+971000000000";
        var customer = await _dbContext.Customers
            .Include(c => c.Company)
            .Include(c => c.Locations)
            .FirstOrDefaultAsync(c => c.Phone == phoneClean && !c.IsArchived, cancellationToken);

        if (customer is null)
        {
            var email = !string.IsNullOrWhiteSpace(dto.Email)
                ? dto.Email.Trim()
                : $"{firstName.ToLower().Replace(" ", "")}.{DateTime.UtcNow.Ticks % 10000}@magnavolt-client.ae";

            customer = new Customer
            {
                FirstName = firstName,
                LastName = lastName,
                Email = email,
                Phone = phoneClean,
                CompanyId = company?.Id,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _dbContext.Customers.Add(customer);
            await _dbContext.SaveChangesAsync(cancellationToken);
        }
        else
        {
            // Link to company if not already linked
            if (customer.CompanyId == null && company != null)
            {
                customer.CompanyId = company.Id;
                customer.UpdatedAt = DateTime.UtcNow;
                await _dbContext.SaveChangesAsync(cancellationToken);
            }
        }

        // 4. Create Initial Location if provided
        if (!string.IsNullOrWhiteSpace(dto.Address) || !string.IsNullOrWhiteSpace(dto.LocationName))
        {
            var locName = !string.IsNullOrWhiteSpace(dto.LocationName)
                ? dto.LocationName.Trim()
                : (company != null ? $"{company.CompanyName} Main Facility" : "Primary Service Location");

            var address = !string.IsNullOrWhiteSpace(dto.Address)
                ? dto.Address.Trim()
                : "Dubai, United Arab Emirates";

            // Check if same location name already exists for this customer
            var existingLoc = await _dbContext.CustomerLocations
                .FirstOrDefaultAsync(l => l.CustomerId == customer.Id && l.LocationName.ToLower() == locName.ToLower() && !l.IsArchived, cancellationToken);

            if (existingLoc is null)
            {
                var isFirstLocation = !await _dbContext.CustomerLocations.AnyAsync(l => l.CustomerId == customer.Id && !l.IsArchived, cancellationToken);

                var newLocation = new CustomerLocation
                {
                    CustomerId = customer.Id,
                    LocationName = locName,
                    Address = address,
                    Area = dto.Area?.Trim() ?? "Dubai",
                    City = dto.City?.Trim() ?? "Dubai",
                    LandmarkNotes = dto.LandmarkNotes?.Trim(),
                    MapUrl = dto.MapUrl?.Trim(),
                    Latitude = dto.Latitude,
                    Longitude = dto.Longitude,
                    ContactPerson = $"{firstName} {lastName}".Trim(),
                    ContactPhone = phoneClean,
                    IsPrimary = isFirstLocation,
                    IsArchived = false,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _dbContext.CustomerLocations.Add(newLocation);
                await _dbContext.SaveChangesAsync(cancellationToken);
            }
        }

        return await GetByIdAsync(customer.Id, cancellationToken);
    }

    public async Task<Result<List<CustomerLocationDto>>> GetLocationsAsync(long customerId, CancellationToken cancellationToken = default)
    {
        var locations = await _dbContext.CustomerLocations
            .AsNoTracking()
            .Where(l => l.CustomerId == customerId && !l.IsArchived)
            .OrderByDescending(l => l.IsPrimary)
            .ThenBy(l => l.LocationName)
            .Select(l => new CustomerLocationDto(
                l.Id,
                l.CustomerId,
                l.LocationName,
                l.Address,
                l.Area,
                l.City,
                l.LandmarkNotes,
                l.MapUrl,
                l.Latitude,
                l.Longitude,
                l.ContactPerson,
                l.ContactPhone,
                l.IsPrimary
            ))
            .ToListAsync(cancellationToken);

        return Result.Success(locations);
    }

    public async Task<Result<CustomerLocationDto>> AddLocationAsync(long customerId, CreateCustomerLocationDto dto, CancellationToken cancellationToken = default)
    {
        var customerExists = await _dbContext.Customers
            .AnyAsync(c => c.Id == customerId && !c.IsArchived, cancellationToken);

        if (!customerExists)
        {
            return Result.Failure<CustomerLocationDto>(new Error("Customer.NotFound", $"Customer with ID {customerId} was not found."));
        }

        if (dto.IsPrimary)
        {
            // Unset existing primary locations for this customer
            var existingPrimary = await _dbContext.CustomerLocations
                .Where(l => l.CustomerId == customerId && l.IsPrimary && !l.IsArchived)
                .ToListAsync(cancellationToken);

            foreach (var loc in existingPrimary)
            {
                loc.IsPrimary = false;
                loc.UpdatedAt = DateTime.UtcNow;
            }
        }

        var newLoc = new CustomerLocation
        {
            CustomerId = customerId,
            LocationName = dto.LocationName.Trim(),
            Address = dto.Address.Trim(),
            Area = dto.Area?.Trim(),
            City = string.IsNullOrWhiteSpace(dto.City) ? "Dubai" : dto.City.Trim(),
            LandmarkNotes = dto.LandmarkNotes?.Trim(),
            MapUrl = dto.MapUrl?.Trim(),
            Latitude = dto.Latitude,
            Longitude = dto.Longitude,
            ContactPerson = dto.ContactPerson?.Trim(),
            ContactPhone = dto.ContactPhone?.Trim(),
            IsPrimary = dto.IsPrimary,
            IsArchived = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.CustomerLocations.Add(newLoc);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(new CustomerLocationDto(
            newLoc.Id,
            newLoc.CustomerId,
            newLoc.LocationName,
            newLoc.Address,
            newLoc.Area,
            newLoc.City,
            newLoc.LandmarkNotes,
            newLoc.MapUrl,
            newLoc.Latitude,
            newLoc.Longitude,
            newLoc.ContactPerson,
            newLoc.ContactPhone,
            newLoc.IsPrimary
        ));
    }

    public async Task<Result<CustomerDetailDto>> UpdateAsync(long id, UpdateCustomerDto dto, CancellationToken cancellationToken = default)
    {
        var customer = await _dbContext.Customers
            .Include(c => c.Company)
            .Include(c => c.Locations.Where(l => !l.IsArchived))
            .FirstOrDefaultAsync(c => c.Id == id && !c.IsArchived, cancellationToken);

        if (customer == null)
        {
            return Result.Failure<CustomerDetailDto>(new Error("Customer.NotFound", $"Customer with ID {id} was not found."));
        }

        customer.FirstName = dto.FirstName.Trim();
        customer.LastName = dto.LastName?.Trim() ?? string.Empty;
        customer.Email = dto.Email?.Trim() ?? string.Empty;
        customer.Phone = dto.Phone.Trim();
        customer.CompanyId = dto.CompanyId;
        customer.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(id, cancellationToken);
    }

    public async Task<Result<bool>> DeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        var customer = await _dbContext.Customers
            .FirstOrDefaultAsync(c => c.Id == id && !c.IsArchived, cancellationToken);

        if (customer == null)
        {
            return Result.Failure<bool>(new Error("Customer.NotFound", $"Customer with ID {id} was not found."));
        }

        customer.IsArchived = true;
        customer.UpdatedAt = DateTime.UtcNow;

        // Archive customer's locations as well
        var locations = await _dbContext.CustomerLocations
            .Where(l => l.CustomerId == id && !l.IsArchived)
            .ToListAsync(cancellationToken);

        foreach (var loc in locations)
        {
            loc.IsArchived = true;
            loc.UpdatedAt = DateTime.UtcNow;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(true);
    }
}
