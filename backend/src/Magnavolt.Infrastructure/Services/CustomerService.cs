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

    public async Task<Result<List<CustomerSearchDto>>> SearchClientsAsync(string? query, string? filter = null, CancellationToken cancellationToken = default)
    {
        var dbQuery = _dbContext.Customers
            .AsNoTracking()
            .Include(c => c.Company)
            .Include(c => c.Locations)
            .AsQueryable();

        var normalizedFilter = filter?.Trim().ToLowerInvariant();
        if (normalizedFilter == "archived")
        {
            dbQuery = dbQuery.Where(c => c.IsArchived);
        }
        else if (normalizedFilter == "all")
        {
            // Include both active and archived
        }
        else
        {
            // Default: active only
            dbQuery = dbQuery.Where(c => !c.IsArchived);
        }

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
                c.Locations.Count(l => !l.IsArchived),
                c.Locations.Where(l => !l.IsArchived).Select(l => new CustomerLocationDto(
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
                _dbContext.Quotations.Count(q => q.CustomerId == c.Id),
                c.Invoices.Count,
                c.IsArchived,
                !(c.ServiceRequests.Any() ||
                  _dbContext.Quotations.Any(q => q.CustomerId == c.Id) ||
                  c.Invoices.Any() ||
                  c.AdvancePayments.Any() ||
                  c.CreditNotes.Any() ||
                  c.DebitNotes.Any() ||
                  _dbContext.SparePartsOrders.Any(s => s.CustomerId == c.Id)),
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
            .Include(c => c.Locations)
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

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
            customer.Locations.Where(l => l.IsPrimary && !l.IsArchived).Select(l => l.Address).FirstOrDefault()
                ?? customer.Locations.Where(l => !l.IsArchived).Select(l => l.Address).FirstOrDefault()
                ?? customer.Company?.Address,
            customer.Locations.Where(l => l.IsPrimary && !l.IsArchived).Select(l => l.Area).FirstOrDefault()
                ?? customer.Locations.Where(l => !l.IsArchived).Select(l => l.Area).FirstOrDefault()
                ?? customer.Company?.City ?? "Dubai",
            customer.Locations.Where(l => l.IsPrimary && !l.IsArchived).Select(l => l.City).FirstOrDefault()
                ?? customer.Locations.Where(l => !l.IsArchived).Select(l => l.City).FirstOrDefault()
                ?? customer.Company?.City ?? "Dubai",
            customer.Locations.Where(l => !l.IsArchived).Select(l => new CustomerLocationDto(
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
            customer.IsArchived,
            customer.CreatedAt,
            customer.UpdatedAt
        );

        return Result.Success(dto);
    }

    public async Task<Result<CustomerHistoryDto>> GetCustomerHistoryAsync(long id, CancellationToken cancellationToken = default)
    {
        var customerResult = await GetByIdAsync(id, cancellationToken);
        if (customerResult.IsFailure)
        {
            return Result.Failure<CustomerHistoryDto>(customerResult.Error);
        }

        var customer = customerResult.Value;

        var serviceRequests = await _dbContext.ServiceRequests
            .AsNoTracking()
            .Where(sr => sr.CustomerId == id)
            .OrderByDescending(sr => sr.CreatedAt)
            .Take(25)
            .Select(sr => new CustomerServiceRequestSummaryDto(
                sr.Id,
                sr.ReferenceCode,
                sr.Priority.ToString(),
                sr.Status.ToString(),
                sr.ServiceType.ToString(),
                sr.ProblemDescription,
                !string.IsNullOrWhiteSpace(sr.EquipmentType)
                    ? (sr.EquipmentType + " " + (sr.EquipmentModel ?? "")).Trim()
                    : null,
                sr.CreatedAt,
                sr.PreferredVisitDate
            ))
            .ToListAsync(cancellationToken);

        var quotations = await _dbContext.Quotations
            .AsNoTracking()
            .Where(q => q.CustomerId == id)
            .OrderByDescending(q => q.CreatedAt)
            .Take(25)
            .Select(q => new CustomerQuotationSummaryDto(
                q.Id,
                q.QuotationNumber,
                q.QuotationType.ToString(),
                q.Status.ToString(),
                q.GrandTotal,
                q.CurrencyCode,
                q.CreatedAt
            ))
            .ToListAsync(cancellationToken);

        var invoices = await _dbContext.Invoices
            .AsNoTracking()
            .Where(i => i.CustomerId == id)
            .OrderByDescending(i => i.IssuedAt)
            .Take(25)
            .Select(i => new CustomerInvoiceSummaryDto(
                i.Id,
                i.InvoiceNumber,
                i.InvoiceType.ToString(),
                i.Status.ToString(),
                i.GrandTotal,
                i.AmountPaid,
                i.BalanceDue,
                i.CurrencyCode,
                i.IssuedAt
            ))
            .ToListAsync(cancellationToken);

        var equipmentList = new List<CustomerEquipmentSummaryDto>();
        if (customer.CompanyId.HasValue)
        {
            equipmentList = await _dbContext.Equipment
                .AsNoTracking()
                .Where(e => e.CompanyId == customer.CompanyId.Value && !e.IsArchived)
                .OrderBy(e => e.EquipmentType)
                .ThenBy(e => e.Brand)
                .Select(e => new CustomerEquipmentSummaryDto(
                    e.Id,
                    e.EquipmentType,
                    e.Brand,
                    e.Model,
                    e.SerialNumber,
                    e.LocationNotes
                ))
                .ToListAsync(cancellationToken);
        }

        var totalJobs = await _dbContext.ServiceRequests.CountAsync(sr => sr.CustomerId == id, cancellationToken);
        var totalQuotations = await _dbContext.Quotations.CountAsync(q => q.CustomerId == id, cancellationToken);
        var totalInvoices = await _dbContext.Invoices.CountAsync(i => i.CustomerId == id, cancellationToken);
        var totalInvoicedAmount = await _dbContext.Invoices
            .Where(i => i.CustomerId == id)
            .SumAsync(i => (decimal?)i.GrandTotal, cancellationToken) ?? 0m;
        var totalOutstandingBalance = await _dbContext.Invoices
            .Where(i => i.CustomerId == id)
            .SumAsync(i => (decimal?)i.BalanceDue, cancellationToken) ?? 0m;

        var hasAdvances = await _dbContext.CustomerAdvancePayments.AnyAsync(ap => ap.CustomerId == id, cancellationToken);
        var hasCreditNotes = await _dbContext.CreditNotes.AnyAsync(cn => cn.CustomerId == id, cancellationToken);
        var hasDebitNotes = await _dbContext.DebitNotes.AnyAsync(dn => dn.CustomerId == id, cancellationToken);
        var hasPartsOrders = await _dbContext.SparePartsOrders.AnyAsync(so => so.CustomerId == id, cancellationToken);

        var reasons = new List<string>();
        if (totalJobs > 0) reasons.Add($"{totalJobs} Job Card(s)");
        if (totalQuotations > 0) reasons.Add($"{totalQuotations} Quotation(s)");
        if (totalInvoices > 0) reasons.Add($"{totalInvoices} Invoice(s)");
        if (hasAdvances) reasons.Add("Customer Advance Payment(s)");
        if (hasCreditNotes) reasons.Add("Credit Note(s)");
        if (hasDebitNotes) reasons.Add("Debit Note(s)");
        if (hasPartsOrders) reasons.Add("Spare Parts Order(s)");

        var canPermanentlyDelete = reasons.Count == 0;
        var blockedReason = canPermanentlyDelete
            ? null
            : $"Permanent deletion is blocked because customer has active/historical operational records: {string.Join(", ", reasons)}. Archive customer instead.";

        var historyDto = new CustomerHistoryDto(
            customer,
            serviceRequests,
            quotations,
            invoices,
            equipmentList,
            totalJobs,
            totalQuotations,
            totalInvoices,
            totalInvoicedAmount,
            totalOutstandingBalance,
            canPermanentlyDelete,
            blockedReason
        );

        return Result.Success(historyDto);
    }

    public async Task<Result<CustomerDetailDto>> QuickCreateAsync(QuickCreateCustomerDto dto, CancellationToken cancellationToken = default)
    {
        // 1. Resolve or Create Company
        Company? company = null;
        if (dto.CompanyId.HasValue && dto.CompanyId.Value != 1)
        {
            company = await _dbContext.Companies
                .FirstOrDefaultAsync(c => c.Id == dto.CompanyId.Value, cancellationToken);
            if (company != null && company.IsArchived)
            {
                company.IsArchived = false;
                company.UpdatedAt = DateTime.UtcNow;
            }
        }
        else if (!string.IsNullOrWhiteSpace(dto.CompanyName))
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
            .Include(c => c.Locations)
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

        if (customer == null)
        {
            return Result.Failure<CustomerDetailDto>(new Error("Customer.NotFound", $"Customer with ID {id} was not found."));
        }

        customer.FirstName = dto.FirstName.Trim();
        customer.LastName = dto.LastName?.Trim() ?? string.Empty;
        customer.Email = dto.Email?.Trim() ?? string.Empty;
        customer.Phone = dto.Phone.Trim();
        customer.UpdatedAt = DateTime.UtcNow;

        // Company updates
        if (dto.CompanyId.HasValue && dto.CompanyId != customer.CompanyId)
        {
            customer.CompanyId = dto.CompanyId;
            if (dto.CompanyId.Value != 1)
            {
                var targetCompany = await _dbContext.Companies.FirstOrDefaultAsync(c => c.Id == dto.CompanyId.Value, cancellationToken);
                if (targetCompany != null && targetCompany.IsArchived)
                {
                    targetCompany.IsArchived = false;
                    targetCompany.UpdatedAt = DateTime.UtcNow;
                }
            }
        }

        if (customer.Company != null)
        {
            if (!string.IsNullOrWhiteSpace(dto.CompanyName))
            {
                customer.Company.CompanyName = dto.CompanyName.Trim();
            }
            if (dto.TrnNumber != null)
            {
                customer.Company.TrnNumber = string.IsNullOrWhiteSpace(dto.TrnNumber) ? null : dto.TrnNumber.Trim();
            }
            if (dto.TradeLicenseNumber != null)
            {
                customer.Company.TradeLicenseNumber = string.IsNullOrWhiteSpace(dto.TradeLicenseNumber) ? null : dto.TradeLicenseNumber.Trim();
            }
            customer.Company.UpdatedAt = DateTime.UtcNow;
        }
        else if (customer.CompanyId == null && !string.IsNullOrWhiteSpace(dto.CompanyName))
        {
            var compName = dto.CompanyName.Trim();
            var existingCompany = await _dbContext.Companies
                .FirstOrDefaultAsync(c => c.CompanyName.ToLower() == compName.ToLower() && !c.IsArchived, cancellationToken);

            if (existingCompany != null)
            {
                customer.CompanyId = existingCompany.Id;
            }
            else
            {
                var newCompany = new Company
                {
                    CompanyName = compName,
                    TrnNumber = dto.TrnNumber?.Trim(),
                    TradeLicenseNumber = dto.TradeLicenseNumber?.Trim(),
                    Address = dto.PrimaryAddress?.Trim() ?? "Dubai, UAE",
                    City = dto.PrimaryCity?.Trim() ?? "Dubai",
                    ContactPhone = dto.Phone.Trim(),
                    ContactEmail = dto.Email?.Trim() ?? string.Empty,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                _dbContext.Companies.Add(newCompany);
                await _dbContext.SaveChangesAsync(cancellationToken);
                customer.CompanyId = newCompany.Id;
            }
        }

        // Primary location update or creation
        var primaryLoc = customer.Locations.FirstOrDefault(l => l.IsPrimary && !l.IsArchived)
            ?? customer.Locations.FirstOrDefault(l => !l.IsArchived);

        if (primaryLoc != null)
        {
            if (!string.IsNullOrWhiteSpace(dto.PrimaryAddress)) primaryLoc.Address = dto.PrimaryAddress.Trim();
            if (dto.PrimaryArea != null) primaryLoc.Area = dto.PrimaryArea.Trim();
            if (!string.IsNullOrWhiteSpace(dto.PrimaryCity)) primaryLoc.City = dto.PrimaryCity.Trim();
            if (dto.PrimaryLandmarkNotes != null) primaryLoc.LandmarkNotes = dto.PrimaryLandmarkNotes.Trim();
            primaryLoc.ContactPerson = $"{customer.FirstName} {customer.LastName}".Trim();
            primaryLoc.ContactPhone = customer.Phone;
            primaryLoc.UpdatedAt = DateTime.UtcNow;
        }
        else if (!string.IsNullOrWhiteSpace(dto.PrimaryAddress))
        {
            var newLoc = new CustomerLocation
            {
                CustomerId = customer.Id,
                LocationName = !string.IsNullOrWhiteSpace(dto.CompanyName) ? $"{dto.CompanyName.Trim()} Main Facility" : "Primary Facility",
                Address = dto.PrimaryAddress.Trim(),
                Area = dto.PrimaryArea?.Trim() ?? "Dubai",
                City = dto.PrimaryCity?.Trim() ?? "Dubai",
                LandmarkNotes = dto.PrimaryLandmarkNotes?.Trim(),
                ContactPerson = $"{customer.FirstName} {customer.LastName}".Trim(),
                ContactPhone = customer.Phone,
                IsPrimary = true,
                IsArchived = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            _dbContext.CustomerLocations.Add(newLoc);
        }

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "Customer",
            EntityId = customer.Id,
            Action = $"Updated customer details for {customer.FirstName} {customer.LastName} (ID {customer.Id}).",
            CreatedAt = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(id, cancellationToken);
    }

    public async Task<Result<bool>> ArchiveAsync(long id, CancellationToken cancellationToken = default)
    {
        var customer = await _dbContext.Customers
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

        if (customer == null)
        {
            return Result.Failure<bool>(new Error("Customer.NotFound", $"Customer with ID {id} was not found."));
        }

        if (customer.IsArchived)
        {
            return Result.Success(true);
        }

        customer.IsArchived = true;
        customer.UpdatedAt = DateTime.UtcNow;

        var locations = await _dbContext.CustomerLocations
            .Where(l => l.CustomerId == id && !l.IsArchived)
            .ToListAsync(cancellationToken);

        foreach (var loc in locations)
        {
            loc.IsArchived = true;
            loc.UpdatedAt = DateTime.UtcNow;
        }

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "Customer",
            EntityId = customer.Id,
            Action = $"Archived customer {customer.FirstName} {customer.LastName} (ID {customer.Id}) and {locations.Count} locations.",
            CreatedAt = DateTime.UtcNow
        });

        // Lifecycle Synchronization: Commercial Accounts
        if (customer.CompanyId.HasValue && customer.CompanyId.Value != 1)
        {
            var companyId = customer.CompanyId.Value;
            var hasOtherActiveCustomers = await _dbContext.Customers
                .AnyAsync(c => c.CompanyId == companyId && c.Id != customer.Id && !c.IsArchived, cancellationToken);

            if (!hasOtherActiveCustomers)
            {
                var company = await _dbContext.Companies
                    .FirstOrDefaultAsync(co => co.Id == companyId, cancellationToken);
                if (company != null && !company.IsArchived)
                {
                    company.IsArchived = true;
                    company.UpdatedAt = DateTime.UtcNow;

                    _dbContext.AuditLogs.Add(new AuditLog
                    {
                        EntityName = "Company",
                        EntityId = company.Id,
                        Action = $"Auto-archived corporate account {company.CompanyName} (ID {company.Id}) because all associated customer contacts are archived.",
                        CreatedAt = DateTime.UtcNow
                    });
                }
            }
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(true);
    }

    public async Task<Result<bool>> UnarchiveAsync(long id, CancellationToken cancellationToken = default)
    {
        var customer = await _dbContext.Customers
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

        if (customer == null)
        {
            return Result.Failure<bool>(new Error("Customer.NotFound", $"Customer with ID {id} was not found."));
        }

        if (!customer.IsArchived)
        {
            return Result.Success(true);
        }

        customer.IsArchived = false;
        customer.UpdatedAt = DateTime.UtcNow;

        var locations = await _dbContext.CustomerLocations
            .Where(l => l.CustomerId == id && l.IsArchived)
            .ToListAsync(cancellationToken);

        foreach (var loc in locations)
        {
            loc.IsArchived = false;
            loc.UpdatedAt = DateTime.UtcNow;
        }

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "Customer",
            EntityId = customer.Id,
            Action = $"Reactivated customer {customer.FirstName} {customer.LastName} (ID {customer.Id}) and restored {locations.Count} locations.",
            CreatedAt = DateTime.UtcNow
        });

        // Lifecycle Synchronization: Commercial Accounts
        if (customer.CompanyId.HasValue && customer.CompanyId.Value != 1)
        {
            var companyId = customer.CompanyId.Value;
            var company = await _dbContext.Companies
                .FirstOrDefaultAsync(co => co.Id == companyId, cancellationToken);
            if (company != null && company.IsArchived)
            {
                company.IsArchived = false;
                company.UpdatedAt = DateTime.UtcNow;

                _dbContext.AuditLogs.Add(new AuditLog
                {
                    EntityName = "Company",
                    EntityId = company.Id,
                    Action = $"Auto-reactivated corporate account {company.CompanyName} (ID {company.Id}) because customer contact {customer.FirstName} {customer.LastName} was unarchived.",
                    CreatedAt = DateTime.UtcNow
                });
            }
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(true);
    }

    public async Task<Result<bool>> PermanentDeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        var customer = await _dbContext.Customers
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

        if (customer == null)
        {
            return Result.Failure<bool>(new Error("Customer.NotFound", $"Customer with ID {id} was not found."));
        }

        var totalJobs = await _dbContext.ServiceRequests.CountAsync(sr => sr.CustomerId == id, cancellationToken);
        var totalQuotes = await _dbContext.Quotations.CountAsync(q => q.CustomerId == id, cancellationToken);
        var totalInvoices = await _dbContext.Invoices.CountAsync(i => i.CustomerId == id, cancellationToken);
        var hasAdvances = await _dbContext.CustomerAdvancePayments.AnyAsync(ap => ap.CustomerId == id, cancellationToken);
        var hasCreditNotes = await _dbContext.CreditNotes.AnyAsync(cn => cn.CustomerId == id, cancellationToken);
        var hasDebitNotes = await _dbContext.DebitNotes.AnyAsync(dn => dn.CustomerId == id, cancellationToken);
        var hasPartsOrders = await _dbContext.SparePartsOrders.AnyAsync(so => so.CustomerId == id, cancellationToken);

        if (totalJobs > 0 || totalQuotes > 0 || totalInvoices > 0 || hasAdvances || hasCreditNotes || hasDebitNotes || hasPartsOrders)
        {
            return Result.Failure<bool>(new Error(
                "Customer.CannotDeleteWithOperationalRecords",
                "Permanent deletion is prohibited because this customer has operational or financial records (Job Cards, Quotations, Invoices, Payments, Notes, or Orders). You may Archive this customer instead."));
        }

        // Capture CompanyId before deleting customer
        var companyId = customer.CompanyId;

        // Operational records are 0. Proceed with safe deletion of locations and customer.
        var locations = await _dbContext.CustomerLocations
            .Where(l => l.CustomerId == id)
            .ToListAsync(cancellationToken);

        _dbContext.CustomerLocations.RemoveRange(locations);
        _dbContext.Customers.Remove(customer);

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "Customer",
            EntityId = id,
            Action = $"Permanently deleted customer {customer.FirstName} {customer.LastName} (ID {id}) with 0 operational records.",
            CreatedAt = DateTime.UtcNow
        });

        // Lifecycle Synchronization: Inspect linked Company
        if (companyId.HasValue && companyId.Value != 1)
        {
            var targetCompanyId = companyId.Value;
            var remainingCustomersExist = await _dbContext.Customers
                .AnyAsync(c => c.CompanyId == targetCompanyId && c.Id != id, cancellationToken);

            var company = await _dbContext.Companies
                .FirstOrDefaultAsync(co => co.Id == targetCompanyId, cancellationToken);

            if (company != null)
            {
                if (!remainingCustomersExist)
                {
                    // Zero remaining customers (active or archived).
                    // Check whether ANY records reference the Company:
                    var companyHasEquipment = await _dbContext.Equipment.AnyAsync(e => e.CompanyId == targetCompanyId, cancellationToken);
                    var companyHasInvoices = await _dbContext.Invoices.AnyAsync(i => i.CompanyId == targetCompanyId, cancellationToken);
                    var companyHasCreditNotes = await _dbContext.CreditNotes.AnyAsync(cn => cn.CompanyId == targetCompanyId, cancellationToken);
                    var companyHasDebitNotes = await _dbContext.DebitNotes.AnyAsync(dn => dn.CompanyId == targetCompanyId, cancellationToken);
                    var companyHasPartsOrders = await _dbContext.SparePartsOrders.AnyAsync(po => po.CompanyId == targetCompanyId, cancellationToken);
                    var companyHasAdvances = await _dbContext.CustomerAdvancePayments.AnyAsync(ap => ap.CompanyId == targetCompanyId, cancellationToken);
                    var companyHasAdjustments = await _dbContext.FinancialAdjustments.AnyAsync(ba => ba.CompanyId == targetCompanyId, cancellationToken);
                    var companyHasOpeningBalances = await _dbContext.FinancialOpeningBalances.AnyAsync(ob => ob.CompanyId == targetCompanyId, cancellationToken);
                    var companyHasWriteOffs = await _dbContext.FinancialWriteOffs.AnyAsync(wo => wo.CompanyId == targetCompanyId, cancellationToken);
                    var companyHasServiceRequests = await _dbContext.ServiceRequests.AnyAsync(sr => (sr.Equipment != null && sr.Equipment.CompanyId == targetCompanyId) || sr.BusinessName == company.CompanyName, cancellationToken);

                    // We NEVER delete a Company if any dependency/history remains.
                    // If there are ZERO remaining Customers AND ZERO dependent/historical records:
                    // Safe soft-archive the Company instead of hard-deleting it.
                    if (!company.IsArchived)
                    {
                        company.IsArchived = true;
                        company.UpdatedAt = DateTime.UtcNow;

                        _dbContext.AuditLogs.Add(new AuditLog
                        {
                            EntityName = "Company",
                            EntityId = company.Id,
                            Action = $"Auto-archived corporate account {company.CompanyName} (ID {company.Id}) after permanent deletion of its last customer contact.",
                            CreatedAt = DateTime.UtcNow
                        });
                    }
                }
                else
                {
                    // There are remaining customers. Check if any remaining customer is active.
                    var hasActiveCustomers = await _dbContext.Customers
                        .AnyAsync(c => c.CompanyId == targetCompanyId && c.Id != id && !c.IsArchived, cancellationToken);

                    if (!hasActiveCustomers && !company.IsArchived)
                    {
                        company.IsArchived = true;
                        company.UpdatedAt = DateTime.UtcNow;

                        _dbContext.AuditLogs.Add(new AuditLog
                        {
                            EntityName = "Company",
                            EntityId = company.Id,
                            Action = $"Auto-archived corporate account {company.CompanyName} (ID {company.Id}) because no active customer contacts remain.",
                            CreatedAt = DateTime.UtcNow
                        });
                    }
                }
            }
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(true);
    }

    public async Task<Result<bool>> DeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        return await ArchiveAsync(id, cancellationToken);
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
