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

    public Task<Result<bool>> DeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        // Backward-compatible redirect to DeactivateAsync
        return DeactivateAsync(id, cancellationToken);
    }

    public async Task<Result<bool>> DeactivateAsync(long id, CancellationToken cancellationToken = default)
    {
        var staffMember = await _context.StaffMembers
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (staffMember == null)
        {
            return Result.Failure<bool>(new Error("Staff.NotFound", $"Staff member with ID {id} was not found."));
        }

        staffMember.IsActive = false;
        staffMember.UpdatedAt = DateTime.UtcNow;

        var linkedUser = staffMember.User ?? await _context.Users.FirstOrDefaultAsync(u => u.StaffMemberId == staffMember.Id, cancellationToken);
        if (linkedUser != null)
        {
            linkedUser.IsActive = false;
            linkedUser.UpdatedAt = DateTime.UtcNow;
        }

        var adminUser = _currentUserService.Username ?? "Administrator";
        var adminUserId = _currentUserService.UserId;

        _context.AuditLogs.Add(new AuditLog
        {
            EntityName = "StaffMember",
            EntityId = staffMember.Id,
            Action = $"Admin '{adminUser}' deactivated staff member '{staffMember.StaffName}' (ID {staffMember.Id}).",
            PerformedByUserId = adminUserId,
            CreatedAt = DateTime.UtcNow
        });

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Success(true);
    }

    public async Task<Result<bool>> ReactivateAsync(long id, CancellationToken cancellationToken = default)
    {
        var staffMember = await _context.StaffMembers
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (staffMember == null)
        {
            return Result.Failure<bool>(new Error("Staff.NotFound", $"Staff member with ID {id} was not found."));
        }

        staffMember.IsActive = true;
        staffMember.UpdatedAt = DateTime.UtcNow;

        var linkedUser = staffMember.User ?? await _context.Users.FirstOrDefaultAsync(u => u.StaffMemberId == staffMember.Id, cancellationToken);
        if (linkedUser != null)
        {
            linkedUser.IsActive = true;
            linkedUser.UpdatedAt = DateTime.UtcNow;
        }

        var adminUser = _currentUserService.Username ?? "Administrator";
        var adminUserId = _currentUserService.UserId;

        _context.AuditLogs.Add(new AuditLog
        {
            EntityName = "StaffMember",
            EntityId = staffMember.Id,
            Action = $"Admin '{adminUser}' reactivated staff member '{staffMember.StaffName}' (ID {staffMember.Id}).",
            PerformedByUserId = adminUserId,
            CreatedAt = DateTime.UtcNow
        });

        await _context.SaveChangesAsync(cancellationToken);

        return Result.Success(true);
    }

    public async Task<Result<StaffLifecycleStatusDto>> GetLifecycleStatusAsync(long id, CancellationToken cancellationToken = default)
    {
        var staffMember = await _context.StaffMembers
            .AsNoTracking()
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (staffMember == null)
        {
            return Result.Failure<StaffLifecycleStatusDto>(new Error("Staff.NotFound", $"Staff member with ID {id} was not found."));
        }

        var linkedUser = staffMember.User ?? await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.StaffMemberId == staffMember.Id, cancellationToken);
        var isSystemSeed = staffMember.Id <= 3L;

        var assignedJobsCount = await _context.ServiceRequests.CountAsync(sr => sr.AssignedStaffMemberId == id, cancellationToken);
        var staffQuotesCount = await _context.Quotations.CountAsync(q => q.PreparedByStaffId == id || q.ReviewedByStaffId == id || q.ApprovedByStaffId == id, cancellationToken);
        var staffInvoicesCount = await _context.Invoices.CountAsync(i => i.PreparedByStaffId == id || i.ReviewedByStaffId == id || i.ApprovedByStaffId == id, cancellationToken);

        int createdServiceRequestsCount = 0;
        int equipmentServiceHistoryCount = 0;
        int stockMovementsCount = 0;
        int financialTransactionsCount = 0;
        int userQuotationsCount = 0;
        int userInvoicesCount = 0;

        if (linkedUser != null)
        {
            var uId = linkedUser.Id;
            createdServiceRequestsCount = await _context.ServiceRequests.CountAsync(sr => sr.CreatedByUserId == uId, cancellationToken);
            equipmentServiceHistoryCount = await _context.EquipmentServiceHistories.CountAsync(esh => esh.PerformedByUserId == uId, cancellationToken);
            stockMovementsCount = await _context.StockMovements.CountAsync(sm => sm.PerformedByUserId == uId, cancellationToken);

            userQuotationsCount = await _context.Quotations.CountAsync(q => q.CreatedByUserId == uId || q.ApprovedByUserId == uId, cancellationToken);
            userInvoicesCount = await _context.Invoices.CountAsync(i => i.CreatedByUserId == uId || i.IssuedByUserId == uId || i.ApprovedByUserId == uId, cancellationToken);

            var creditNotes = await _context.CreditNotes.CountAsync(cn => cn.CreatedByUserId == uId || cn.ApprovedByUserId == uId, cancellationToken);
            var debitNotes = await _context.DebitNotes.CountAsync(dn => dn.CreatedByUserId == uId, cancellationToken);
            var advances = await _context.CustomerAdvancePayments.CountAsync(ap => ap.CreatedByUserId == uId, cancellationToken);
            var allocations = await _context.PaymentAllocations.CountAsync(pa => pa.AllocatedByUserId == uId, cancellationToken);
            var writeOffs = await _context.FinancialWriteOffs.CountAsync(wo => wo.AuthorizedByUserId == uId, cancellationToken);
            var adjustments = await _context.FinancialAdjustments.CountAsync(fa => fa.CreatedByUserId == uId, cancellationToken);
            var openingBalances = await _context.FinancialOpeningBalances.CountAsync(ob => ob.CreatedByUserId == uId, cancellationToken);

            financialTransactionsCount = creditNotes + debitNotes + advances + allocations + writeOffs + adjustments + openingBalances;
        }

        var totalQuotations = staffQuotesCount + userQuotationsCount;
        var totalInvoices = staffInvoicesCount + userInvoicesCount;

        var blockedReasons = new List<string>();

        if (staffMember.IsActive)
        {
            blockedReasons.Add("Active staff members cannot be permanently deleted. Deactivate this staff member first.");
        }

        if (assignedJobsCount > 0)
        {
            blockedReasons.Add($"Technician is assigned to {assignedJobsCount} Job Card(s) / Service Request(s).");
        }

        if (totalQuotations > 0)
        {
            blockedReasons.Add($"Technician is referenced in {totalQuotations} Quotation(s).");
        }

        if (totalInvoices > 0)
        {
            blockedReasons.Add($"Technician is referenced in {totalInvoices} Invoice(s).");
        }

        if (createdServiceRequestsCount > 0)
        {
            blockedReasons.Add($"Technician's user account created {createdServiceRequestsCount} Service Request(s).");
        }

        if (equipmentServiceHistoryCount > 0)
        {
            blockedReasons.Add($"Technician performed {equipmentServiceHistoryCount} Equipment Service History record(s).");
        }

        if (stockMovementsCount > 0)
        {
            blockedReasons.Add($"Technician logged {stockMovementsCount} Stock Movement record(s).");
        }

        if (financialTransactionsCount > 0)
        {
            blockedReasons.Add($"Technician is referenced in {financialTransactionsCount} Financial Transaction record(s).");
        }

        if (linkedUser != null && string.Equals(linkedUser.Role, "Admin", StringComparison.OrdinalIgnoreCase))
        {
            blockedReasons.Add("Administrator accounts cannot be deleted through the staff lifecycle.");
        }

        var canPermanentlyDelete = blockedReasons.Count == 0;
        var deleteBlockedReason = blockedReasons.Count > 0 ? string.Join(" ", blockedReasons) : null;

        var statusDto = new StaffLifecycleStatusDto
        {
            Id = staffMember.Id,
            StaffName = staffMember.StaffName,
            Username = linkedUser?.Username,
            IsActive = staffMember.IsActive,
            IsSystemSeed = isSystemSeed,
            HasAccount = linkedUser != null,
            AssignedJobsCount = assignedJobsCount,
            CreatedServiceRequestsCount = createdServiceRequestsCount,
            QuotationsCount = totalQuotations,
            InvoicesCount = totalInvoices,
            EquipmentServiceHistoryCount = equipmentServiceHistoryCount,
            StockMovementsCount = stockMovementsCount,
            FinancialTransactionsCount = financialTransactionsCount,
            CanPermanentlyDelete = canPermanentlyDelete,
            DeleteBlockedReason = deleteBlockedReason,
            BlockedReasons = blockedReasons
        };

        return Result.Success(statusDto);
    }

    public async Task<Result<bool>> PermanentDeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        // 1. Fetch lifecycle status to perform strict guard checks
        var statusResult = await GetLifecycleStatusAsync(id, cancellationToken);
        if (!statusResult.IsSuccess)
        {
            return Result.Failure<bool>(statusResult.Error);
        }

        var status = statusResult.Value;
        if (!status.CanPermanentlyDelete)
        {
            return Result.Failure<bool>(new Error(
                "Staff.CannotDeleteWithOperationalRecords",
                $"Permanent deletion is prohibited: {status.DeleteBlockedReason} You should keep this technician deactivated instead."));
        }

        // 2. Fetch tracking entities
        var staffMember = await _context.StaffMembers
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (staffMember == null)
        {
            return Result.Failure<bool>(new Error("Staff.NotFound", $"Staff member with ID {id} was not found."));
        }

        var linkedUser = staffMember.User ?? await _context.Users.FirstOrDefaultAsync(u => u.StaffMemberId == staffMember.Id, cancellationToken);

        if (linkedUser != null && string.Equals(linkedUser.Role, "Admin", StringComparison.OrdinalIgnoreCase))
        {
            return Result.Failure<bool>(new Error(
                "Staff.CannotDeleteAdmin",
                "Administrator accounts cannot be deleted through the staff lifecycle."));
        }

        // 3. Execute atomic transaction
        using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            if (linkedUser != null)
            {
                // Disassociate any login/session audit logs performed by this user so audit log history is 100% preserved
                var userAuditLogs = await _context.AuditLogs
                    .Where(a => a.PerformedByUserId == linkedUser.Id)
                    .ToListAsync(cancellationToken);

                foreach (var log in userAuditLogs)
                {
                    log.PerformedByUserId = null;
                }

                // Clean up transient authentication records
                var refreshTokens = await _context.RefreshTokens
                    .Where(rt => rt.UserId == linkedUser.Id)
                    .ToListAsync(cancellationToken);
                if (refreshTokens.Any())
                {
                    _context.RefreshTokens.RemoveRange(refreshTokens);
                }

                var pushSubs = await _context.PushSubscriptions
                    .Where(ps => ps.UserId == linkedUser.Id)
                    .ToListAsync(cancellationToken);
                if (pushSubs.Any())
                {
                    _context.PushSubscriptions.RemoveRange(pushSubs);
                }

                var notifications = await _context.Notifications
                    .Where(n => n.RecipientUserId == linkedUser.Id)
                    .ToListAsync(cancellationToken);
                if (notifications.Any())
                {
                    _context.Notifications.RemoveRange(notifications);
                }

                // Sever circular 1:1 foreign keys
                staffMember.UserId = null;
                staffMember.User = null;
                linkedUser.StaffMemberId = null;
                linkedUser.StaffMember = null;
                await _context.SaveChangesAsync(cancellationToken);

                // Remove linked dedicated technician user
                _context.Users.Remove(linkedUser);
            }
            else
            {
                staffMember.UserId = null;
                staffMember.User = null;
                await _context.SaveChangesAsync(cancellationToken);
            }

            // Remove staff member entity
            _context.StaffMembers.Remove(staffMember);

            // Record administrative permanent-deletion audit log
            var adminUser = _currentUserService.Username ?? "Administrator";
            var adminUserId = _currentUserService.UserId;

            _context.AuditLogs.Add(new AuditLog
            {
                EntityName = "StaffMember",
                EntityId = id,
                Action = $"Admin '{adminUser}' permanently deleted inactive staff member '{staffMember.StaffName}' (ID {id}) with 0 operational records.",
                PerformedByUserId = adminUserId,
                CreatedAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return Result.Success(true);
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<bool>(new Error("Staff.DeleteFailed", $"Failed to permanently delete staff member: {ex.Message}"));
        }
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
        var adminUserId = _currentUserService.UserId;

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
