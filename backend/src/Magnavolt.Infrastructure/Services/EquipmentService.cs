using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Equipment;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class EquipmentService : IEquipmentService
{
    private readonly MagnavoltDbContext _dbContext;

    public EquipmentService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<List<EquipmentDto>>> GetAllAsync(string? search = null, long? companyId = null, CancellationToken cancellationToken = default)
    {
        var query = _dbContext.Equipment
            .AsNoTracking()
            .Include(e => e.Company)
            .Include(e => e.ServiceRequests)
            .Where(e => !e.IsArchived);

        if (companyId.HasValue && companyId.Value > 0)
        {
            query = query.Where(e => e.CompanyId == companyId.Value);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(e =>
                e.EquipmentType.ToLower().Contains(term) ||
                e.Brand.ToLower().Contains(term) ||
                e.Model.ToLower().Contains(term) ||
                e.SerialNumber.ToLower().Contains(term) ||
                (e.Company != null && e.Company.CompanyName.ToLower().Contains(term))
            );
        }

        var list = await query
            .OrderBy(e => e.Brand)
            .ThenBy(e => e.Model)
            .Select(e => new EquipmentDto(
                e.Id,
                e.CompanyId,
                e.Company != null ? e.Company.CompanyName : null,
                e.EquipmentType,
                e.Brand,
                e.Model,
                e.SerialNumber,
                e.LocationNotes,
                e.ServiceRequests.Count(sr => sr.Status != ServiceRequestStatus.Completed && sr.Status != ServiceRequestStatus.Cancelled),
                e.CreatedAt,
                e.UpdatedAt
            ))
            .ToListAsync(cancellationToken);

        return Result.Success(list);
    }

    public async Task<Result<EquipmentDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var e = await _dbContext.Equipment
            .AsNoTracking()
            .Include(eq => eq.Company)
            .Include(eq => eq.ServiceRequests)
            .FirstOrDefaultAsync(eq => eq.Id == id && !eq.IsArchived, cancellationToken);

        if (e == null)
        {
            return Result.Failure<EquipmentDto>(new Error("Equipment.NotFound", $"Equipment with ID {id} was not found."));
        }

        var dto = new EquipmentDto(
            e.Id,
            e.CompanyId,
            e.Company != null ? e.Company.CompanyName : null,
            e.EquipmentType,
            e.Brand,
            e.Model,
            e.SerialNumber,
            e.LocationNotes,
            e.ServiceRequests.Count(sr => sr.Status != ServiceRequestStatus.Completed && sr.Status != ServiceRequestStatus.Cancelled),
            e.CreatedAt,
            e.UpdatedAt
        );

        return Result.Success(dto);
    }

    public async Task<Result<EquipmentDto>> CreateAsync(CreateEquipmentDto dto, CancellationToken cancellationToken = default)
    {
        var company = await _dbContext.Companies.FindAsync(new object[] { dto.CompanyId }, cancellationToken);
        if (company == null)
        {
            return Result.Failure<EquipmentDto>(new Error("Company.NotFound", $"Company with ID {dto.CompanyId} was not found."));
        }

        var equipment = new Equipment
        {
            CompanyId = dto.CompanyId,
            EquipmentType = dto.EquipmentType.Trim(),
            Brand = dto.Brand.Trim(),
            Model = dto.Model.Trim(),
            SerialNumber = dto.SerialNumber.Trim(),
            LocationNotes = dto.LocationNotes?.Trim(),
            IsArchived = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.Equipment.Add(equipment);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(equipment.Id, cancellationToken);
    }

    public async Task<Result<EquipmentDto>> UpdateAsync(long id, UpdateEquipmentDto dto, CancellationToken cancellationToken = default)
    {
        var equipment = await _dbContext.Equipment.FirstOrDefaultAsync(e => e.Id == id && !e.IsArchived, cancellationToken);
        if (equipment == null)
        {
            return Result.Failure<EquipmentDto>(new Error("Equipment.NotFound", $"Equipment with ID {id} was not found."));
        }

        equipment.EquipmentType = dto.EquipmentType.Trim();
        equipment.Brand = dto.Brand.Trim();
        equipment.Model = dto.Model.Trim();
        equipment.SerialNumber = dto.SerialNumber.Trim();
        if (dto.LocationNotes != null) equipment.LocationNotes = dto.LocationNotes.Trim();
        equipment.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(equipment.Id, cancellationToken);
    }

    public async Task<Result<bool>> DeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        var equipment = await _dbContext.Equipment.FirstOrDefaultAsync(e => e.Id == id && !e.IsArchived, cancellationToken);
        if (equipment == null)
        {
            return Result.Failure<bool>(new Error("Equipment.NotFound", $"Equipment with ID {id} was not found."));
        }

        equipment.IsArchived = true;
        equipment.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success(true);
    }
}
