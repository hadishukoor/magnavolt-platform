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

    public async Task<Result<BulkCustomerImportPreviewResultDto>> PreviewBulkImportAsync(BulkCustomerImportExecuteRequestDto request, CancellationToken cancellationToken = default)
    {
        if (request?.Rows == null || request.Rows.Count == 0)
        {
            return Result.Failure<BulkCustomerImportPreviewResultDto>(new Error("BulkImport.Empty", "No customer rows provided for import preview."));
        }

        var previewRows = new List<BulkCustomerImportPreviewRowDto>();
        var seenPhonesInBatch = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var seenEmailsInBatch = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        // Pre-fetch active customer phone and emails to minimize query latency
        var existingPhones = await _dbContext.Customers
            .AsNoTracking()
            .Where(c => !c.IsArchived && !string.IsNullOrWhiteSpace(c.Phone))
            .Select(c => c.Phone)
            .ToListAsync(cancellationToken);
        var existingPhoneSet = new HashSet<string>(existingPhones.Select(CleanPhoneNumber), StringComparer.OrdinalIgnoreCase);

        var existingEmails = await _dbContext.Customers
            .AsNoTracking()
            .Where(c => !c.IsArchived && !string.IsNullOrWhiteSpace(c.Email))
            .Select(c => c.Email.Trim().ToLower())
            .ToListAsync(cancellationToken);
        var existingEmailSet = new HashSet<string>(existingEmails, StringComparer.OrdinalIgnoreCase);

        var existingCompanies = await _dbContext.Companies
            .AsNoTracking()
            .Where(c => !c.IsArchived)
            .Select(c => new { c.Id, c.CompanyName, c.TrnNumber })
            .ToListAsync(cancellationToken);
        var existingCompanyNames = new HashSet<string>(existingCompanies.Select(c => c.CompanyName.Trim().ToLower()), StringComparer.OrdinalIgnoreCase);
        var existingCompanyTrns = new HashSet<string>(existingCompanies.Where(c => !string.IsNullOrWhiteSpace(c.TrnNumber)).Select(c => c.TrnNumber!.Trim().ToLower()), StringComparer.OrdinalIgnoreCase);

        int readyCount = 0;
        int existingCount = 0;
        int errorCount = 0;

        foreach (var row in request.Rows)
        {
            var rawCustomerName = (row.CustomerName ?? string.Empty).Trim();
            var rawPhone = (row.Phone ?? string.Empty).Trim();
            var rawEmail = (row.Email ?? string.Empty).Trim().ToLower();
            var rawCompany = (row.CompanyName ?? string.Empty).Trim();
            var rawCity = !string.IsNullOrWhiteSpace(row.City) ? row.City.Trim() : (!string.IsNullOrWhiteSpace(row.Emirate) ? row.Emirate.Trim() : "Dubai");

            var cleanPhone = CleanPhoneNumber(rawPhone);

            // Validation Checks
            if (string.IsNullOrWhiteSpace(rawCustomerName) || rawCustomerName.Length < 2)
            {
                errorCount++;
                previewRows.Add(new BulkCustomerImportPreviewRowDto(
                    row.RowNumber,
                    rawCustomerName,
                    rawCompany,
                    rawPhone,
                    rawEmail,
                    rawCity,
                    "ERROR",
                    "Customer Name is required and must be at least 2 characters.",
                    false,
                    false
                ));
                continue;
            }

            if (string.IsNullOrWhiteSpace(cleanPhone) || cleanPhone.Length < 7)
            {
                errorCount++;
                previewRows.Add(new BulkCustomerImportPreviewRowDto(
                    row.RowNumber,
                    rawCustomerName,
                    rawCompany,
                    rawPhone,
                    rawEmail,
                    rawCity,
                    "ERROR",
                    "A valid contact phone number with at least 7 digits is required.",
                    false,
                    false
                ));
                continue;
            }

            if (!string.IsNullOrWhiteSpace(rawEmail) && (!rawEmail.Contains('@') || !rawEmail.Contains('.')))
            {
                errorCount++;
                previewRows.Add(new BulkCustomerImportPreviewRowDto(
                    row.RowNumber,
                    rawCustomerName,
                    rawCompany,
                    rawPhone,
                    rawEmail,
                    rawCity,
                    "ERROR",
                    $"Invalid email format: '{rawEmail}'.",
                    false,
                    false
                ));
                continue;
            }

            // Check Duplicate within uploaded batch
            if (seenPhonesInBatch.Contains(cleanPhone))
            {
                existingCount++;
                previewRows.Add(new BulkCustomerImportPreviewRowDto(
                    row.RowNumber,
                    rawCustomerName,
                    rawCompany,
                    rawPhone,
                    rawEmail,
                    rawCity,
                    "EXISTS",
                    $"Duplicate phone '{rawPhone}' detected in the uploaded batch.",
                    !string.IsNullOrWhiteSpace(rawCompany) && existingCompanyNames.Contains(rawCompany.ToLower()),
                    true
                ));
                continue;
            }
            seenPhonesInBatch.Add(cleanPhone);

            if (!string.IsNullOrWhiteSpace(rawEmail))
            {
                if (seenEmailsInBatch.Contains(rawEmail))
                {
                    existingCount++;
                    previewRows.Add(new BulkCustomerImportPreviewRowDto(
                        row.RowNumber,
                        rawCustomerName,
                        rawCompany,
                        rawPhone,
                        rawEmail,
                        rawCity,
                        "EXISTS",
                        $"Duplicate email '{rawEmail}' detected in the uploaded batch.",
                        !string.IsNullOrWhiteSpace(rawCompany) && existingCompanyNames.Contains(rawCompany.ToLower()),
                        true
                    ));
                    continue;
                }
                seenEmailsInBatch.Add(rawEmail);
            }

            // Check Database Existing
            var isCustExisting = existingPhoneSet.Contains(cleanPhone) || (!string.IsNullOrWhiteSpace(rawEmail) && existingEmailSet.Contains(rawEmail));
            var isCompExisting = !string.IsNullOrWhiteSpace(rawCompany) && (existingCompanyNames.Contains(rawCompany.ToLower()) || (!string.IsNullOrWhiteSpace(row.TrnNumber) && existingCompanyTrns.Contains(row.TrnNumber.Trim().ToLower())));

            if (isCustExisting)
            {
                existingCount++;
                previewRows.Add(new BulkCustomerImportPreviewRowDto(
                    row.RowNumber,
                    rawCustomerName,
                    rawCompany,
                    rawPhone,
                    rawEmail,
                    rawCity,
                    "EXISTS",
                    $"Customer with phone {rawPhone} or email already exists in system directory.",
                    isCompExisting,
                    true
                ));
            }
            else
            {
                readyCount++;
                var msg = isCompExisting 
                    ? $"Ready for import (will link to existing company '{rawCompany}')."
                    : "Ready for import (new customer & company will be created).";
                previewRows.Add(new BulkCustomerImportPreviewRowDto(
                    row.RowNumber,
                    rawCustomerName,
                    rawCompany,
                    rawPhone,
                    rawEmail,
                    rawCity,
                    "READY",
                    msg,
                    isCompExisting,
                    false
                ));
            }
        }

        return Result.Success(new BulkCustomerImportPreviewResultDto(
            request.Rows.Count,
            readyCount,
            existingCount,
            errorCount,
            previewRows
        ));
    }

    public async Task<Result<BulkCustomerImportExecuteResultDto>> ExecuteBulkImportAsync(BulkCustomerImportExecuteRequestDto request, CancellationToken cancellationToken = default)
    {
        if (request?.Rows == null || request.Rows.Count == 0)
        {
            return Result.Failure<BulkCustomerImportExecuteResultDto>(new Error("BulkImport.Empty", "No customer rows provided for execution."));
        }

        var importedIds = new List<long>();
        var messages = new List<string>();
        var seenPhonesInBatch = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        int skippedCount = 0;
        int errorCount = 0;

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            foreach (var row in request.Rows)
            {
                var rawCustomerName = (row.CustomerName ?? string.Empty).Trim();
                var rawPhone = (row.Phone ?? string.Empty).Trim();
                var rawEmail = (row.Email ?? string.Empty).Trim().ToLower();
                var rawCompany = (row.CompanyName ?? string.Empty).Trim();
                var rawAddress = (row.Address ?? string.Empty).Trim();
                var rawCity = !string.IsNullOrWhiteSpace(row.City) ? row.City.Trim() : (!string.IsNullOrWhiteSpace(row.Emirate) ? row.Emirate.Trim() : "Dubai");
                var rawFacility = !string.IsNullOrWhiteSpace(row.FacilityLocationName) ? row.FacilityLocationName.Trim() : (!string.IsNullOrWhiteSpace(rawCompany) ? $"{rawCompany} Facility" : "Primary Service Location");
                var cleanPhone = CleanPhoneNumber(rawPhone);

                if (string.IsNullOrWhiteSpace(rawCustomerName) && !string.IsNullOrWhiteSpace(rawCompany))
                {
                    rawCustomerName = rawCompany;
                }

                if (string.IsNullOrWhiteSpace(rawCustomerName) || rawCustomerName.Length < 2)
                {
                    errorCount++;
                    messages.Add($"Row {row.RowNumber}: Customer Name is required and must be at least 2 characters.");
                    continue;
                }

                if (string.IsNullOrWhiteSpace(cleanPhone) || cleanPhone.Length < 7)
                {
                    errorCount++;
                    messages.Add($"Row {row.RowNumber}: A valid contact phone number with at least 7 digits is required.");
                    continue;
                }

                if (!string.IsNullOrWhiteSpace(rawEmail) && (!rawEmail.Contains("@") || !rawEmail.Contains(".")))
                {
                    errorCount++;
                    messages.Add($"Row {row.RowNumber}: Invalid email format: '{rawEmail}'.");
                    continue;
                }

                // Check duplicate within uploaded batch
                if (seenPhonesInBatch.Contains(cleanPhone))
                {
                    skippedCount++;
                    messages.Add($"Row {row.RowNumber}: Duplicate phone '{rawPhone}' detected in the uploaded batch.");
                    continue;
                }
                seenPhonesInBatch.Add(cleanPhone);

                // Check existing customer in database
                var existingCustomer = await _dbContext.Customers
                    .Include(c => c.Company)
                    .Include(c => c.Locations)
                    .FirstOrDefaultAsync(c => !c.IsArchived && (c.Phone == rawPhone || c.Phone == cleanPhone || (!string.IsNullOrWhiteSpace(rawEmail) && c.Email.ToLower() == rawEmail)), cancellationToken);

                if (existingCustomer != null)
                {
                    skippedCount++;
                    messages.Add($"Row {row.RowNumber}: Customer '{existingCustomer.FirstName} {existingCustomer.LastName}' already exists (ID {existingCustomer.Id}).");
                    continue;
                }

                // Resolve or Create Company
                Company? company = null;
                if (!string.IsNullOrWhiteSpace(rawCompany))
                {
                    company = await _dbContext.Companies
                        .FirstOrDefaultAsync(c => !c.IsArchived && (c.CompanyName.ToLower() == rawCompany.ToLower() || (!string.IsNullOrWhiteSpace(row.TrnNumber) && c.TrnNumber == row.TrnNumber.Trim())), cancellationToken);

                    if (company == null)
                    {
                        company = new Company
                        {
                            CompanyName = rawCompany,
                            TrnNumber = !string.IsNullOrWhiteSpace(row.TrnNumber) ? row.TrnNumber.Trim() : null,
                            Address = !string.IsNullOrWhiteSpace(rawAddress) ? rawAddress : $"{rawCity}, UAE",
                            City = rawCity,
                            ContactPhone = rawPhone,
                            ContactEmail = rawEmail,
                            CreatedAt = DateTime.UtcNow,
                            UpdatedAt = DateTime.UtcNow
                        };
                        _dbContext.Companies.Add(company);
                        await _dbContext.SaveChangesAsync(cancellationToken);
                    }
                    else if (!string.IsNullOrWhiteSpace(row.TrnNumber) && string.IsNullOrWhiteSpace(company.TrnNumber))
                    {
                        company.TrnNumber = row.TrnNumber.Trim();
                        company.UpdatedAt = DateTime.UtcNow;
                        await _dbContext.SaveChangesAsync(cancellationToken);
                    }
                }

                // Split Customer Name
                var nameParts = rawCustomerName.Split(' ', 2, StringSplitOptions.RemoveEmptyEntries);
                var firstName = nameParts.Length > 0 ? nameParts[0] : rawCustomerName;
                var lastName = nameParts.Length > 1 ? nameParts[1] : string.Empty;

                var email = !string.IsNullOrWhiteSpace(rawEmail)
                    ? rawEmail
                    : $"{firstName.ToLower().Replace(" ", "")}.{cleanPhone.Substring(Math.Max(0, cleanPhone.Length - 4))}@magnavolt-client.ae";

                var newCustomer = new Customer
                {
                    FirstName = firstName,
                    LastName = lastName,
                    Email = email,
                    Phone = rawPhone,
                    CompanyId = company?.Id,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _dbContext.Customers.Add(newCustomer);
                await _dbContext.SaveChangesAsync(cancellationToken);

                // Create primary CustomerLocation
                var locationAddress = !string.IsNullOrWhiteSpace(rawAddress)
                    ? rawAddress
                    : (company?.Address ?? $"{rawCity}, United Arab Emirates");

                var newLocation = new CustomerLocation
                {
                    CustomerId = newCustomer.Id,
                    LocationName = rawFacility,
                    Address = locationAddress,
                    Area = !string.IsNullOrWhiteSpace(row.Emirate) ? row.Emirate.Trim() : rawCity,
                    City = rawCity,
                    LandmarkNotes = !string.IsNullOrWhiteSpace(row.Notes) ? row.Notes.Trim() : "Bulk imported customer facility",
                    ContactPerson = $"{firstName} {lastName}".Trim(),
                    ContactPhone = rawPhone,
                    IsPrimary = true,
                    IsArchived = false,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _dbContext.CustomerLocations.Add(newLocation);
                await _dbContext.SaveChangesAsync(cancellationToken);

                _dbContext.AuditLogs.Add(new AuditLog
                {
                    EntityName = "Customer",
                    EntityId = newCustomer.Id,
                    Action = $"Bulk imported customer {newCustomer.FirstName} {newCustomer.LastName} ({company?.CompanyName ?? "Individual"}) with location {newLocation.LocationName}.",
                    CreatedAt = DateTime.UtcNow
                });

                importedIds.Add(newCustomer.Id);
                messages.Add($"Row {row.RowNumber}: Successfully imported {newCustomer.FirstName} {newCustomer.LastName} (ID {newCustomer.Id}).");
            }

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return Result.Success(new BulkCustomerImportExecuteResultDto(
                importedIds.Count,
                skippedCount,
                errorCount,
                importedIds,
                messages
            ));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<BulkCustomerImportExecuteResultDto>(new Error("BulkImport.ExecutionFailed", $"Bulk customer import failed: {ex.Message}"));
        }
    }

    private static string CleanPhoneNumber(string phone)
    {
        if (string.IsNullOrWhiteSpace(phone)) return string.Empty;
        var digits = new string(phone.Where(char.IsDigit).ToArray());
        return digits;
    }
}
