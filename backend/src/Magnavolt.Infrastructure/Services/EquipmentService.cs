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

    public async Task<Result<EquipmentHistoryDto>> GetHistoryAsync(long id, CancellationToken cancellationToken = default)
    {
        var e = await _dbContext.Equipment
            .AsNoTracking()
            .Include(eq => eq.Company)
                .ThenInclude(c => c.Customers)
            .FirstOrDefaultAsync(eq => eq.Id == id && !eq.IsArchived, cancellationToken);

        if (e == null)
        {
            return Result.Failure<EquipmentHistoryDto>(new Error("Equipment.NotFound", $"Equipment with ID {id} was not found."));
        }

        var activeTicketsCount = await _dbContext.ServiceRequests
            .CountAsync(sr => sr.EquipmentId == id && sr.Status != ServiceRequestStatus.Completed && sr.Status != ServiceRequestStatus.Cancelled, cancellationToken);

        var equipmentDto = new EquipmentDto(
            e.Id,
            e.CompanyId,
            e.Company != null ? e.Company.CompanyName : null,
            e.EquipmentType,
            e.Brand,
            e.Model,
            e.SerialNumber,
            e.LocationNotes,
            activeTicketsCount,
            e.CreatedAt,
            e.UpdatedAt
        );

        ClientCompanySummaryDto? companyDto = null;
        var contacts = new List<EquipmentCustomerContactDto>();
        if (e.Company != null)
        {
            companyDto = new ClientCompanySummaryDto(
                e.Company.Id,
                e.Company.CompanyName,
                e.Company.TradeLicenseNumber,
                e.Company.TrnNumber,
                e.Company.Address,
                e.Company.City,
                e.Company.ContactPhone,
                e.Company.ContactEmail
            );

            contacts = e.Company.Customers
                .Where(c => !c.IsArchived)
                .OrderBy(c => c.FirstName)
                .Select(c => new EquipmentCustomerContactDto(
                    c.Id,
                    $"{c.FirstName} {c.LastName}".Trim(),
                    c.Email,
                    c.Phone
                ))
                .ToList();
        }

        var serviceRequests = await _dbContext.ServiceRequests
            .AsNoTracking()
            .Include(sr => sr.AssignedStaffMember)
            .Where(sr => sr.EquipmentId == id)
            .OrderByDescending(sr => sr.CreatedAt)
            .Select(sr => new EquipmentServiceRequestSummaryDto(
                sr.Id,
                sr.ReferenceCode,
                sr.Status.ToString(),
                sr.Priority.ToString(),
                sr.ServiceType.ToString(),
                sr.ProblemDescription,
                sr.DiagnosticFindings,
                sr.AssignedStaffMember != null ? sr.AssignedStaffMember.StaffName : null,
                sr.CreatedAt,
                sr.ClosedAt
            ))
            .ToListAsync(cancellationToken);

        var serviceHistories = await _dbContext.EquipmentServiceHistories
            .AsNoTracking()
            .Include(esh => esh.ServiceRequest)
            .Include(esh => esh.PerformedByUser)
                .ThenInclude(u => u.StaffMember)
            .Where(esh => esh.EquipmentId == id)
            .OrderByDescending(esh => esh.VisitDate)
            .Select(esh => new EquipmentServiceHistoryItemDto(
                esh.Id,
                esh.ServiceRequestId,
                esh.ServiceRequest != null ? esh.ServiceRequest.ReferenceCode : null,
                esh.VisitDate,
                esh.WorkSummary,
                esh.PerformedByUser != null
                    ? (esh.PerformedByUser.StaffMember != null ? esh.PerformedByUser.StaffMember.StaffName : esh.PerformedByUser.Username)
                    : null
            ))
            .ToListAsync(cancellationToken);

        var consumedParts = await _dbContext.ServiceRequestParts
            .AsNoTracking()
            .Include(srp => srp.ServiceRequest)
            .Where(srp => srp.ServiceRequest.EquipmentId == id)
            .OrderByDescending(srp => srp.CreatedAt)
            .Select(srp => new EquipmentPartConsumedDto(
                srp.Id,
                srp.ServiceRequestId,
                srp.ServiceRequest.ReferenceCode,
                srp.PartNumber,
                srp.PartName,
                srp.Quantity,
                srp.UnitPrice,
                srp.TotalPrice,
                srp.CreatedAt
            ))
            .ToListAsync(cancellationToken);

        var totalJobs = serviceRequests.Count;
        var openJobs = serviceRequests.Count(sr => sr.Status != ServiceRequestStatus.Completed.ToString() && sr.Status != ServiceRequestStatus.Cancelled.ToString());
        var completedJobs = serviceRequests.Count(sr => sr.Status == ServiceRequestStatus.Completed.ToString());
        var totalPartsCost = consumedParts.Sum(p => p.TotalPrice);

        var historyDto = new EquipmentHistoryDto(
            equipmentDto,
            companyDto,
            contacts,
            serviceRequests,
            serviceHistories,
            consumedParts,
            totalJobs,
            openJobs,
            completedJobs,
            totalPartsCost
        );

        return Result.Success(historyDto);
    }

    public async Task<Result<EquipmentDto>> CreateAsync(CreateEquipmentDto dto, CancellationToken cancellationToken = default)
    {
        if (dto.CompanyId == 1)
        {
            return Result.Failure<EquipmentDto>(new Error("Equipment.InvalidCompany", "Equipment cannot be registered under the primary Magnavolt master entity."));
        }

        var company = await _dbContext.Companies.FirstOrDefaultAsync(c => c.Id == dto.CompanyId && !c.IsArchived, cancellationToken);
        if (company == null)
        {
            return Result.Failure<EquipmentDto>(new Error("Company.NotFound", $"Company with ID {dto.CompanyId} was not found or is archived."));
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
