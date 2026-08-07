using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Staff;
using Magnavolt.Core.Entities;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class StaffService : IStaffService
{
    private readonly MagnavoltDbContext _context;

    public StaffService(MagnavoltDbContext context)
    {
        _context = context;
    }

    public async Task<Result<StaffMemberDto>> CreateAsync(CreateStaffMemberDto request, CancellationToken cancellationToken = default)
    {
        var staffMember = new StaffMember
        {
            StaffName = request.StaffName.Trim(),
            PhoneNumber = request.PhoneNumber.Trim(),
            Expertise = request.Expertise.Trim(),
            Remarks = request.Remarks?.Trim(),
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.StaffMembers.Add(staffMember);
        await _context.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(staffMember));
    }

    public async Task<Result<StaffMemberDto>> UpdateAsync(long id, UpdateStaffMemberDto request, CancellationToken cancellationToken = default)
    {
        var staffMember = await _context.StaffMembers.FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
        if (staffMember == null)
        {
            return Result.Failure<StaffMemberDto>(new Error("Staff.NotFound", $"Staff member with ID {id} was not found."));
        }

        staffMember.StaffName = request.StaffName.Trim();
        staffMember.PhoneNumber = request.PhoneNumber.Trim();
        staffMember.Expertise = request.Expertise.Trim();
        staffMember.Remarks = request.Remarks?.Trim();
        staffMember.IsActive = request.IsActive;
        staffMember.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(staffMember));
    }

    public async Task<Result<StaffMemberDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var staffMember = await _context.StaffMembers.FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
        if (staffMember == null)
        {
            return Result.Failure<StaffMemberDto>(new Error("Staff.NotFound", $"Staff member with ID {id} was not found."));
        }

        return Result.Success(MapToDto(staffMember));
    }

    public async Task<Result<IReadOnlyList<StaffMemberDto>>> GetAllAsync(bool includeInactive = false, CancellationToken cancellationToken = default)
    {
        var query = _context.StaffMembers.AsNoTracking();
        if (!includeInactive)
        {
            query = query.Where(s => s.IsActive);
        }

        var staffMembers = await query
            .OrderBy(s => s.StaffName)
            .Select(s => MapToDto(s))
            .ToListAsync(cancellationToken);

        return Result.Success<IReadOnlyList<StaffMemberDto>>(staffMembers);
    }

    public async Task<Result<bool>> DeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        var staffMember = await _context.StaffMembers.FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
        if (staffMember == null)
        {
            return Result.Failure<bool>(new Error("Staff.NotFound", $"Staff member with ID {id} was not found."));
        }

        // Soft-delete archiving
        staffMember.IsActive = false;
        staffMember.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Success(true);
    }

    private static StaffMemberDto MapToDto(StaffMember staff)
    {
        return new StaffMemberDto
        {
            Id = staff.Id,
            StaffName = staff.StaffName,
            PhoneNumber = staff.PhoneNumber,
            Expertise = staff.Expertise,
            Remarks = staff.Remarks,
            IsActive = staff.IsActive,
            CreatedAt = staff.CreatedAt,
            UpdatedAt = staff.UpdatedAt
        };
    }
}
