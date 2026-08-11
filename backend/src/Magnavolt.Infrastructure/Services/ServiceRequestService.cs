using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.ServiceRequests;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class ServiceRequestService : IServiceRequestService
{
    private readonly MagnavoltDbContext _dbContext;

    public ServiceRequestService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<ServiceRequestDto>> CreateAsync(CreateServiceRequestDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.ProblemDescription))
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.InvalidData", "Problem description is required."));
        }

        var customer = await _dbContext.Customers
            .Include(c => c.Company)
            .FirstOrDefaultAsync(c => c.Id == request.CustomerId && !c.IsArchived, cancellationToken);

        if (customer is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.CustomerNotFound", $"Customer with ID {request.CustomerId} was not found."));
        }

        Equipment? equipment = null;
        if (request.EquipmentId.HasValue)
        {
            equipment = await _dbContext.Equipment
                .FirstOrDefaultAsync(e => e.Id == request.EquipmentId.Value && !e.IsArchived, cancellationToken);

            if (equipment is null)
            {
                return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.EquipmentNotFound", $"Equipment with ID {request.EquipmentId.Value} was not found."));
            }
        }

        var currentYear = DateTime.UtcNow.Year;
        var countThisYear = await _dbContext.ServiceRequests
            .CountAsync(sr => sr.CreatedAt.Year == currentYear, cancellationToken);

        var referenceCode = $"SR-{currentYear}-{(countThisYear + 1):D4}";

        var serviceRequest = new ServiceRequest
        {
            ReferenceCode = referenceCode,
            CustomerId = customer.Id,
            EquipmentId = equipment?.Id,
            Priority = request.Priority,
            Status = ServiceRequestStatus.PendingReview,
            PreferredVisitDate = request.PreferredVisitDate,
            ProblemDescription = request.ProblemDescription,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.ServiceRequests.Add(serviceRequest);
        await _dbContext.SaveChangesAsync(cancellationToken);

        var dto = MapToDto(serviceRequest, customer, equipment, null);
        return Result.Success(dto);
    }

    public async Task<Result<ServiceRequestDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var sr = await _dbContext.ServiceRequests
            .AsNoTracking()
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
    }

    public async Task<Result<IReadOnlyList<ServiceRequestDto>>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var requests = await _dbContext.ServiceRequests
            .AsNoTracking()
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync(cancellationToken);

        var dtos = requests.Select(r => MapToDto(r, r.Customer, r.Equipment, r.AssignedStaffMember)).ToList();
        return Result.Success<IReadOnlyList<ServiceRequestDto>>(dtos);
    }

    public async Task<Result<ServiceRequestDto>> UpdateStatusAsync(long id, UpdateServiceRequestStatusDto request, CancellationToken cancellationToken = default)
    {
        var sr = await _dbContext.ServiceRequests
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        // Validate Lifecycle Transitions
        if (sr.Status == ServiceRequestStatus.Completed && request.Status != ServiceRequestStatus.Completed)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.InvalidStatusTransition", "Completed service requests cannot be reverted to an earlier state."));
        }

        sr.Status = request.Status;
        sr.UpdatedAt = DateTime.UtcNow;

        if (request.Status == ServiceRequestStatus.Completed)
        {
            sr.ClosedAt = request.ClosedAt ?? DateTime.UtcNow;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
    }

    public async Task<Result<ServiceRequestDto>> AssignStaffAsync(long id, AssignStaffDto request, CancellationToken cancellationToken = default)
    {
        var sr = await _dbContext.ServiceRequests
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        var staff = await _dbContext.StaffMembers
            .FirstOrDefaultAsync(s => s.Id == request.StaffMemberId, cancellationToken);

        if (staff is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.StaffNotFound", $"Staff member with ID {request.StaffMemberId} was not found."));
        }

        if (!staff.IsActive)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.StaffInactive", $"Staff member '{staff.StaffName}' is inactive and cannot be assigned."));
        }

        sr.AssignedStaffMemberId = staff.Id;
        sr.AssignedStaffMember = staff;
        
        // Server-side Workflow Transition: Auto-transition to InspectionRequired upon staff assignment if currently PendingReview
        if (sr.Status == ServiceRequestStatus.PendingReview)
        {
            sr.Status = ServiceRequestStatus.InspectionRequired;
        }

        sr.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, staff));
    }

    public async Task<Result<ServiceRequestDto>> RecordDiagnosisAsync(long id, RecordDiagnosisDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.DiagnosticFindings))
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.InvalidDiagnosis", "Diagnostic findings are required."));
        }

        if (string.IsNullOrWhiteSpace(request.RecommendedScope))
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.InvalidScope", "Recommended scope of work is required."));
        }

        var sr = await _dbContext.ServiceRequests
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        sr.DiagnosticFindings = request.DiagnosticFindings.Trim();
        sr.RecommendedScope = request.RecommendedScope.Trim();
        sr.EstimatedLaborHours = request.EstimatedLaborHours;
        sr.DiagnosedAt = DateTime.UtcNow;
        sr.Status = ServiceRequestStatus.InspectionRequired;
        sr.UpdatedAt = DateTime.UtcNow;

        var auditLog = new AuditLog
        {
            EntityName = "ServiceRequest",
            EntityId = sr.Id,
            Action = $"Diagnostic findings recorded for {sr.ReferenceCode}. Status updated to InDiagnosis.",
            PerformedByUserId = 1,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
    }

    public async Task<Result<ServiceRequestDto>> CompleteAsync(long id, CompleteServiceRequestDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.CompletionNotes))
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.InvalidCompletionNotes", "Completion notes describing work performed are required."));
        }

        var sr = await _dbContext.ServiceRequests
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        if (sr.Status == ServiceRequestStatus.Completed)
        {
            return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
        }

        sr.Status = ServiceRequestStatus.Completed;
        sr.ClosedAt = DateTime.UtcNow;
        sr.UpdatedAt = DateTime.UtcNow;

        // Step 4 Automation: Auto-create EquipmentServiceHistory if EquipmentId is present & history does not already exist
        if (sr.EquipmentId.HasValue)
        {
            var historyExists = await _dbContext.EquipmentServiceHistories
                .AnyAsync(esh => esh.ServiceRequestId == sr.Id, cancellationToken);

            if (!historyExists)
            {
                var serviceHistory = new EquipmentServiceHistory
                {
                    EquipmentId = sr.EquipmentId.Value,
                    ServiceRequestId = sr.Id,
                    PerformedByUserId = 1,
                    VisitDate = DateTime.UtcNow,
                    WorkSummary = request.CompletionNotes.Trim()
                };
                _dbContext.EquipmentServiceHistories.Add(serviceHistory);
            }
        }

        var auditLog = new AuditLog
        {
            EntityName = "ServiceRequest",
            EntityId = sr.Id,
            Action = $"Service Request {sr.ReferenceCode} completed and closed. Equipment history recorded.",
            PerformedByUserId = 1,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
    }

    private static ServiceRequestDto MapToDto(ServiceRequest sr, Customer customer, Equipment? equipment, StaffMember? assignedStaff)
    {
        var customerName = $"{customer.FirstName} {customer.LastName}";
        var companyName = customer.Company?.CompanyName;
        var serviceLocation = !string.IsNullOrWhiteSpace(customer.Company?.City) ? customer.Company.City : (customer.Company?.Address ?? "Dubai, UAE");
        var equipmentSummary = equipment != null ? $"{equipment.Brand} {equipment.Model} ({equipment.SerialNumber})" : null;

        var attachments = sr.Attachments?.Select(a => new ServiceRequestAttachmentDto(
            a.Id,
            a.OriginalFileName,
            a.ContentType,
            a.FileSize,
            a.CreatedAt
        )).ToList();

        return new ServiceRequestDto(
            sr.Id,
            sr.ReferenceCode,
            sr.CustomerId,
            customerName,
            companyName,
            serviceLocation,
            sr.EquipmentId,
            equipmentSummary,
            assignedStaff?.Id ?? sr.AssignedStaffMemberId,
            assignedStaff?.StaffName,
            assignedStaff?.PhoneNumber,
            sr.Priority,
            sr.Status,
            sr.PreferredVisitDate,
            sr.ProblemDescription,
            sr.DiagnosticFindings,
            sr.RecommendedScope,
            sr.EstimatedLaborHours,
            sr.DiagnosedAt,
            sr.ClosedAt,
            sr.CreatedAt,
            sr.UpdatedAt,
            attachments
        );
    }
}
