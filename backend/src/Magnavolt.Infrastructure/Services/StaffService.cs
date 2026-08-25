using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Staff;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class StaffService : IStaffService
{
    private readonly MagnavoltDbContext _context;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ICurrentUserService _currentUserService;

    public StaffService(MagnavoltDbContext context, IPasswordHasher passwordHasher, ICurrentUserService currentUserService)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _currentUserService = currentUserService;
    }

    public async Task<Result<StaffMemberDto>> CreateAsync(CreateStaffMemberDto request, CancellationToken cancellationToken = default)
    {
        // If technician account is requested, validate username availability before creating staff
        string? normalizedUsername = null;
        if (request.CreateTechnicianAccount)
        {
            if (string.IsNullOrWhiteSpace(request.Username))
            {
                return Result.Failure<StaffMemberDto>(new Error("Staff.InvalidUsername", "Username is required when creating a technician login account."));
            }

            normalizedUsername = request.Username.Trim().ToLowerInvariant();
            var usernameTaken = await _context.Users.AnyAsync(u => u.Username == normalizedUsername, cancellationToken);
            if (usernameTaken)
            {
                return Result.Failure<StaffMemberDto>(new Error("Staff.UsernameTaken", $"The username '{request.Username}' is already in use."));
            }

            if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 6)
            {
                return Result.Failure<StaffMemberDto>(new Error("Staff.InvalidPassword", "Password must be at least 6 characters long."));
            }
        }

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

        // Provision User Account if requested
        if (request.CreateTechnicianAccount && normalizedUsername != null)
        {
            var email = !string.IsNullOrWhiteSpace(request.Email) 
                ? request.Email.Trim() 
                : $"{normalizedUsername}@magnavoltuae.com";

            var user = new User
            {
                Username = normalizedUsername,
                Email = email,
                PasswordHash = _passwordHasher.HashPassword(request.Password!),
                Role = "Technician",
                StaffMemberId = staffMember.Id,
                IsActive = staffMember.IsActive,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync(cancellationToken);

            staffMember.UserId = user.Id;
            staffMember.User = user;
            await _context.SaveChangesAsync(cancellationToken);
        }

        return Result.Success(MapToDto(staffMember));
    }

    public async Task<Result<StaffMemberDto>> UpdateAsync(long id, UpdateStaffMemberDto request, CancellationToken cancellationToken = default)
    {
        var staffMember = await _context.StaffMembers
            .Include(s => s.User)
            .Include(s => s.AssignedServiceRequests)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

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

        // Fetch or link corresponding User account
        var linkedUser = staffMember.User ?? await _context.Users.FirstOrDefaultAsync(u => u.StaffMemberId == staffMember.Id, cancellationToken);

        // Account Deactivation Cascade
        if (!staffMember.IsActive)
        {
            if (linkedUser != null)
            {
                linkedUser.IsActive = false;
                linkedUser.UpdatedAt = DateTime.UtcNow;
            }
        }
        else if (request.IsUserActive.HasValue && linkedUser != null)
        {
            linkedUser.IsActive = request.IsUserActive.Value;
            linkedUser.UpdatedAt = DateTime.UtcNow;
        }

        // Provision new login account if requested and not yet existing
        if (request.CreateTechnicianAccount == true && linkedUser == null)
        {
            if (string.IsNullOrWhiteSpace(request.Username))
            {
                return Result.Failure<StaffMemberDto>(new Error("Staff.InvalidUsername", "Username is required when creating a technician login account."));
            }

            var normalizedUsername = request.Username.Trim().ToLowerInvariant();
            var usernameTaken = await _context.Users.AnyAsync(u => u.Username == normalizedUsername, cancellationToken);
            if (usernameTaken)
            {
                return Result.Failure<StaffMemberDto>(new Error("Staff.UsernameTaken", $"The username '{request.Username}' is already in use."));
            }

            if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 6)
            {
                return Result.Failure<StaffMemberDto>(new Error("Staff.InvalidPassword", "Password must be at least 6 characters long."));
            }

            var email = !string.IsNullOrWhiteSpace(request.Email) 
                ? request.Email.Trim() 
                : $"{normalizedUsername}@magnavoltuae.com";

            var user = new User
            {
                Username = normalizedUsername,
                Email = email,
                PasswordHash = _passwordHasher.HashPassword(request.Password),
                Role = "Technician",
                StaffMemberId = staffMember.Id,
                IsActive = staffMember.IsActive,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync(cancellationToken);

            staffMember.UserId = user.Id;
            staffMember.User = user;
            linkedUser = user;
        }
        else if (linkedUser != null)
        {
            if (!string.IsNullOrWhiteSpace(request.Password))
            {
                if (request.Password.Length < 6)
                {
                    return Result.Failure<StaffMemberDto>(new Error("Staff.InvalidPassword", "Password must be at least 6 characters long."));
                }
                linkedUser.PasswordHash = _passwordHasher.HashPassword(request.Password);
                linkedUser.UpdatedAt = DateTime.UtcNow;
            }

            if (!string.IsNullOrWhiteSpace(request.Email))
            {
                linkedUser.Email = request.Email.Trim();
                linkedUser.UpdatedAt = DateTime.UtcNow;
            }
        }

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(staffMember, linkedUser));
    }

    public async Task<Result<StaffMemberDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var staffMember = await _context.StaffMembers
            .AsNoTracking()
            .Include(s => s.User)
            .Include(s => s.AssignedServiceRequests)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (staffMember == null)
        {
            return Result.Failure<StaffMemberDto>(new Error("Staff.NotFound", $"Staff member with ID {id} was not found."));
        }

        var linkedUser = staffMember.User ?? await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.StaffMemberId == staffMember.Id, cancellationToken);
        return Result.Success(MapToDto(staffMember, linkedUser));
    }

    public async Task<Result<IReadOnlyList<StaffMemberDto>>> GetAllAsync(bool includeInactive = false, CancellationToken cancellationToken = default)
    {
        var query = _context.StaffMembers
            .AsNoTracking()
            .Include(s => s.User)
            .Include(s => s.AssignedServiceRequests)
            .AsQueryable();

        if (!includeInactive)
        {
            query = query.Where(s => s.IsActive);
        }

        var staffMembers = await query
            .OrderBy(s => s.StaffName)
            .ToListAsync(cancellationToken);

        // Batch load all users to ensure complete mappings
        var staffIds = staffMembers.Select(s => s.Id).ToList();
        var usersByStaffId = await _context.Users
            .AsNoTracking()
            .Where(u => u.StaffMemberId.HasValue && staffIds.Contains(u.StaffMemberId.Value))
            .ToDictionaryAsync(u => u.StaffMemberId!.Value, cancellationToken);

        var dtos = staffMembers.Select(s => {
            usersByStaffId.TryGetValue(s.Id, out var u);
            return MapToDto(s, u ?? s.User);
        }).ToList();

        return Result.Success<IReadOnlyList<StaffMemberDto>>(dtos);
    }

    public async Task<Result<bool>> DeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        var staffMember = await _context.StaffMembers
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (staffMember == null)
        {
            return Result.Failure<bool>(new Error("Staff.NotFound", $"Staff member with ID {id} was not found."));
        }

        // Soft-delete archiving & deactivation cascade
        staffMember.IsActive = false;
        staffMember.UpdatedAt = DateTime.UtcNow;

        var linkedUser = staffMember.User ?? await _context.Users.FirstOrDefaultAsync(u => u.StaffMemberId == staffMember.Id, cancellationToken);
        if (linkedUser != null)
        {
            linkedUser.IsActive = false;
            linkedUser.UpdatedAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Success(true);
    }

    public async Task<Result> RevokeStaffSessionsAsync(long staffId, string? ipAddress = null, CancellationToken cancellationToken = default)
    {
        var staffMember = await _context.StaffMembers
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == staffId, cancellationToken);

        if (staffMember == null)
        {
            return Result.Failure(new Error("Staff.NotFound", $"Staff member with ID {staffId} was not found."));
        }

        var linkedUser = staffMember.User ?? await _context.Users.FirstOrDefaultAsync(u => u.StaffMemberId == staffMember.Id, cancellationToken);
        if (linkedUser == null)
        {
            return Result.Failure(new Error("Staff.NoAccount", "This staff member does not have a linked login account."));
        }

        var activeTokens = await _context.RefreshTokens
            .Where(r => r.UserId == linkedUser.Id && r.RevokedAt == null)
            .ToListAsync(cancellationToken);

        var adminUser = _currentUserService.Username ?? "Administrator";
        var adminUserId = _currentUserService.UserId ?? 1;

        foreach (var t in activeTokens)
        {
            t.RevokedAt = DateTime.UtcNow;
            t.RevokedByIp = ipAddress;
        }

        _context.AuditLogs.Add(new AuditLog
        {
            EntityName = "StaffMember",
            EntityId = staffMember.Id,
            Action = $"Admin '{adminUser}' remotely revoked ALL ({activeTokens.Count}) active sessions for Technician '{staffMember.StaffName}' ({linkedUser.Username}).",
            PerformedByUserId = adminUserId,
            CreatedAt = DateTime.UtcNow
        });

        await _context.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }

    private static string GetStageName(ServiceRequest sr)
    {
        if (sr.Status == ServiceRequestStatus.Completed) return "Completed";
        if (sr.Status == ServiceRequestStatus.OnHold) return "On Hold / Parts Required";
        if (sr.Status == ServiceRequestStatus.Quoted) return "Quoted / Pending Approval";
        if (sr.Status == ServiceRequestStatus.InProgress)
        {
            return !string.IsNullOrWhiteSpace(sr.DiagnosticFindings) ? "Diagnosis Completed" : "In Progress";
        }
        if (sr.Status == ServiceRequestStatus.InspectionRequired) return "Inspection Assigned";
        return "Pending Review";
    }

    private static StaffMemberDto MapToDto(StaffMember staff, User? user = null)
    {
        var linkedUser = user ?? staff.User;
        var allAssigned = staff.AssignedServiceRequests?.ToList() ?? new List<ServiceRequest>();

        var nonCompletedJobs = allAssigned
            .Where(sr => sr.Status != ServiceRequestStatus.Completed)
            .OrderByDescending(sr => sr.UpdatedAt)
            .ToList();

        var activeJobs = nonCompletedJobs
            .Where(sr => sr.Status == ServiceRequestStatus.InProgress || sr.Status == ServiceRequestStatus.OnHold)
            .ToList();

        var waitingJobs = nonCompletedJobs
            .Where(sr => sr.Status == ServiceRequestStatus.PendingReview || sr.Status == ServiceRequestStatus.InspectionRequired || sr.Status == ServiceRequestStatus.Quoted)
            .ToList();

        var completedJobsCount = allAssigned.Count(sr => sr.Status == ServiceRequestStatus.Completed);
        var isAccountActive = staff.IsActive && (linkedUser == null || linkedUser.IsActive);

        var activeJobSummaries = nonCompletedJobs.Select(sr => new TechnicianJobSummaryDto
        {
            Id = sr.Id,
            ReferenceCode = sr.ReferenceCode,
            Status = sr.Status.ToString(),
            StageName = GetStageName(sr),
            CustomerOrBusinessName = sr.BusinessName ?? sr.ContactPerson ?? sr.CustomerPhone ?? "Commercial Client",
            Priority = (int)sr.Priority,
            PreferredVisitDate = sr.PreferredVisitDate,
            UpdatedAt = sr.UpdatedAt
        }).ToList();

        var firstActiveJob = activeJobs.FirstOrDefault() ?? nonCompletedJobs.FirstOrDefault();

        return new StaffMemberDto
        {
            Id = staff.Id,
            StaffName = staff.StaffName,
            PhoneNumber = staff.PhoneNumber,
            Expertise = staff.Expertise,
            Remarks = staff.Remarks,
            IsActive = staff.IsActive,
            UserId = linkedUser?.Id ?? staff.UserId,
            Username = linkedUser?.Username,
            Email = linkedUser?.Email,
            HasAccount = linkedUser != null,
            UserRole = linkedUser?.Role,
            IsUserActive = linkedUser?.IsActive,
            AssignedJobsCount = nonCompletedJobs.Count,
            ActiveJobsCount = activeJobs.Count,
            WaitingJobsCount = waitingJobs.Count,
            CompletedJobsCount = completedJobsCount,
            AssignedActiveJobsCount = nonCompletedJobs.Count,
            ActiveJobs = activeJobSummaries,
            IsAvailable = isAccountActive,
            AvailabilityStatus = isAccountActive ? "Active" : "Inactive",
            CurrentActiveJobReference = firstActiveJob?.ReferenceCode,
            CurrentActiveJobStatus = firstActiveJob?.Status.ToString(),
            CreatedAt = staff.CreatedAt,
            UpdatedAt = staff.UpdatedAt
        };
    }
}
