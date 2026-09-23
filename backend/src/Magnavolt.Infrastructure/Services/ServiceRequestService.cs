using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Invoices;
using Magnavolt.Application.QuickFix;
using Magnavolt.Application.ServiceRequests;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class ServiceRequestService : IServiceRequestService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;
    private readonly INotificationService _notificationService;
    private readonly IDocumentSequenceService _documentSequenceService;

    public ServiceRequestService(
        MagnavoltDbContext dbContext,
        ICurrentUserService currentUserService,
        INotificationService notificationService,
        IDocumentSequenceService documentSequenceService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
        _notificationService = notificationService;
        _documentSequenceService = documentSequenceService;
    }

    public async Task<Result<ServiceRequestDto>> CreateAsync(CreateServiceRequestDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.ProblemDescription))
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.InvalidDescription", "Problem description is required."));
        }

        // Validate customer if provided
        Customer? customer = null;
        if (request.CustomerId.HasValue)
        {
            customer = await _dbContext.Customers
                .Include(c => c.Company)
                .FirstOrDefaultAsync(c => c.Id == request.CustomerId.Value && !c.IsArchived, cancellationToken);

            if (customer is null)
            {
                return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.CustomerNotFound", $"Customer with ID {request.CustomerId.Value} was not found."));
            }
        }

        // Validate equipment if provided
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

        // Generate Reference Code: SR-YYYY-NNNN
        var currentYear = DateTime.UtcNow.Year;
        var referenceCode = await _documentSequenceService.GetNextServiceRequestNumberAsync(currentYear, cancellationToken);

        var contactPerson = !string.IsNullOrWhiteSpace(request.ContactPerson) 
            ? request.ContactPerson.Trim() 
            : (customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : null);

        var businessName = !string.IsNullOrWhiteSpace(request.BusinessName) 
            ? request.BusinessName.Trim() 
            : (customer?.Company?.CompanyName ?? contactPerson);

        var phone = !string.IsNullOrWhiteSpace(request.Phone) 
            ? request.Phone.Trim() 
            : customer?.Phone;

        var whatsApp = !string.IsNullOrWhiteSpace(request.WhatsAppNumber) 
            ? request.WhatsAppNumber.Trim() 
            : phone;

        var locationArea = !string.IsNullOrWhiteSpace(request.LocationArea) 
            ? request.LocationArea.Trim() 
            : customer?.Company?.City;

        var serviceAddress = !string.IsNullOrWhiteSpace(request.ServiceAddress) 
            ? request.ServiceAddress.Trim() 
            : customer?.Company?.Address;

        var locationName = !string.IsNullOrWhiteSpace(request.LocationName)
            ? request.LocationName.Trim()
            : null;

        var mapUrl = !string.IsNullOrWhiteSpace(request.MapUrl)
            ? request.MapUrl.Trim()
            : null;

        StaffMember? assignedStaff = null;
        string creationSource = "AdminPortal";
        long? createdByUserId = _currentUserService.UserId;

        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            // Mandatory Server-Side Assignment for Technicians:
            // Ignore client-provided assignedStaffMemberId, creationSource, or createdByUserId.
            creationSource = "TechnicianPortal";
            
            long? staffId = _currentUserService.StaffMemberId;
            if (staffId == null && _currentUserService.UserId.HasValue)
            {
                var staff = await _dbContext.StaffMembers
                    .FirstOrDefaultAsync(s => s.UserId == _currentUserService.UserId.Value && s.IsActive, cancellationToken);
                staffId = staff?.Id;
            }

            if (staffId.HasValue)
            {
                assignedStaff = await _dbContext.StaffMembers
                    .FirstOrDefaultAsync(s => s.Id == staffId.Value && s.IsActive, cancellationToken);
            }
        }
        else if (_currentUserService.IsAuthenticated && _currentUserService.IsAdmin)
        {
            creationSource = "AdminPortal";
            if (request.AssignedStaffMemberId.HasValue)
            {
                assignedStaff = await _dbContext.StaffMembers
                    .FirstOrDefaultAsync(s => s.Id == request.AssignedStaffMemberId.Value && s.IsActive, cancellationToken);
                
                if (assignedStaff is null)
                {
                    return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.StaffNotFound", $"Staff member with ID {request.AssignedStaffMemberId.Value} was not found or is inactive."));
                }
            }
        }
        else if (request.AssignedStaffMemberId.HasValue)
        {
            assignedStaff = await _dbContext.StaffMembers
                .FirstOrDefaultAsync(s => s.Id == request.AssignedStaffMemberId.Value && s.IsActive, cancellationToken);
        }

        var serviceRequest = new ServiceRequest
        {
            ReferenceCode = referenceCode,
            CustomerId = request.CustomerId,
            EquipmentId = request.EquipmentId,
            AssignedStaffMemberId = assignedStaff?.Id,
            AssignedStaffMember = assignedStaff,
            Priority = request.Priority,
            Status = ServiceRequestStatus.PendingReview,
            PreferredVisitDate = request.PreferredVisitDate,
            ProblemDescription = request.ProblemDescription.Trim(),
            ServiceType = request.ServiceType,
            BusinessName = businessName,
            ContactPerson = contactPerson,
            CustomerPhone = phone,
            WhatsAppNumber = whatsApp,
            LocationName = locationName,
            LocationArea = locationArea,
            ServiceAddress = serviceAddress,
            LandmarkNotes = request.LandmarkNotes?.Trim(),
            MapUrl = mapUrl,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            CreationSource = creationSource,
            CreatedByUserId = createdByUserId,
            EquipmentType = request.EquipmentType?.Trim(),
            EquipmentModel = request.EquipmentModel?.Trim(),
            AdditionalNotes = request.AdditionalNotes?.Trim(),
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.ServiceRequests.Add(serviceRequest);

        var auditAction = creationSource == "TechnicianPortal"
            ? $"Created service request {referenceCode} from Technician Portal by {_currentUserService.Username ?? "Technician"}."
            : $"Created service request {referenceCode} for {businessName ?? "Commercial Customer"}.";

        var auditLog = new AuditLog
        {
            EntityName = "ServiceRequest",
            EntityId = serviceRequest.Id,
            Action = auditAction,
            PerformedByUserId = _currentUserService.UserId,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        // Notify Admins
        await _notificationService.CreateNotificationForAdminsAsync(
            "ServiceRequestCreated",
            "New Service Request",
            $"Service request {referenceCode} was created for {businessName ?? "Commercial Customer"}.",
            "ServiceRequest",
            serviceRequest.Id,
            cancellationToken);

        return Result.Success(MapToDto(serviceRequest, customer, equipment, assignedStaff));
    }

    public async Task<Result<ServiceRequestDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var sr = await _dbContext.ServiceRequests
            .AsNoTracking()
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.CreatedByUser)
            .Include(s => s.Attachments)
            .Include(s => s.RequiredParts)
                .ThenInclude(p => p.Part)
            .Include(s => s.Quotations)
                .ThenInclude(q => q.Items)
                    .ThenInclude(i => i.Part)
            .Include(s => s.Invoices)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        // Tenancy check for Technician role
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAssigned = sr.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                          || (sr.AssignedStaffMember != null && sr.AssignedStaffMember.UserId == _currentUserService.UserId);
            if (!isAssigned)
            {
                return Result.Failure<ServiceRequestDto>(new Error("Auth.Forbidden", "You are not authorized to view this service request."));
            }
        }

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
    }

    public async Task<Result<IReadOnlyList<ServiceRequestDto>>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        IQueryable<ServiceRequest> query = _dbContext.ServiceRequests
            .AsNoTracking()
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.CreatedByUser)
            .Include(s => s.Attachments)
            .Include(s => s.RequiredParts)
                .ThenInclude(p => p.Part)
            .Include(s => s.Quotations)
                .ThenInclude(q => q.Items)
                    .ThenInclude(i => i.Part)
            .Include(s => s.Invoices);

        // Tenancy filtering for Technician role
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var techStaffId = _currentUserService.StaffMemberId;
            var techUserId = _currentUserService.UserId;
            query = query.Where(s => (techStaffId != null && s.AssignedStaffMemberId == techStaffId) 
                                  || (techUserId != null && s.AssignedStaffMember != null && s.AssignedStaffMember.UserId == techUserId));
        }

        var requests = await query.OrderByDescending(s => s.CreatedAt).ToListAsync(cancellationToken);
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
            .Include(s => s.RequiredParts)
                .ThenInclude(p => p.Part)
            .Include(s => s.Quotations)
                .ThenInclude(q => q.Items)
                    .ThenInclude(i => i.Part)
            .Include(s => s.Invoices)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        var isAdmin = _currentUserService.IsAuthenticated && _currentUserService.IsAdmin;
        var isTechnician = _currentUserService.IsAuthenticated && _currentUserService.IsTechnician;

        // Validate Lifecycle Transitions: Completed requires final invoice workflow
        if (request.Status == ServiceRequestStatus.Completed)
        {
            if (!isAdmin)
            {
                return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.InvoiceRequired", "Normal service requests must be completed through the Create Final Invoice & Complete Job workflow."));
            }
            if (sr.Status != ServiceRequestStatus.InProgress)
            {
                return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotStarted", "Service request must be started before it can be marked as completed."));
            }
            if (string.IsNullOrWhiteSpace(sr.DiagnosticFindings) || string.IsNullOrWhiteSpace(sr.RecommendedScope))
            {
                return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.DiagnosisRequired", "On-site diagnostic findings and recommended scope must be recorded before completing this service request."));
            }
        }
        else if (sr.Status == ServiceRequestStatus.Completed && request.Status != ServiceRequestStatus.Completed)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.InvalidStatusTransition", "Completed service requests cannot be reverted to an earlier state."));
        }

        // Tenancy check for Technician
        if (isTechnician)
        {
            var isAssigned = sr.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                          || (sr.AssignedStaffMember != null && sr.AssignedStaffMember.UserId == _currentUserService.UserId);
            if (!isAssigned)
            {
                return Result.Failure<ServiceRequestDto>(new Error("Auth.Forbidden", "You are not authorized to update this service request."));
            }
        }
        else if (!isAdmin)
        {
            return Result.Failure<ServiceRequestDto>(new Error("Auth.Forbidden", "Unauthorized access."));
        }

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var oldStatus = sr.Status;
            sr.Status = request.Status;
            sr.UpdatedAt = DateTime.UtcNow;

            if (request.Status == ServiceRequestStatus.Completed)
            {
                sr.ClosedAt = request.ClosedAt ?? DateTime.UtcNow;
            }

            var performerName = _currentUserService.Username ?? (isAdmin ? "Administrator" : "Technician");

            // Idempotent Cancellation Stock Return: If transitioning to Cancelled from non-cancelled status, restore stock
            if (request.Status == ServiceRequestStatus.Cancelled && oldStatus != ServiceRequestStatus.Cancelled)
            {
                foreach (var srp in sr.RequiredParts.Where(p => p.Part != null && p.Quantity > 0))
                {
                    var part = srp.Part!;
                    await _dbContext.Database.ExecuteSqlRawAsync(
                        "UPDATE `parts` SET `stock_quantity` = `stock_quantity` + {0}, `updated_at` = UTC_TIMESTAMP() WHERE `id` = {1}",
                        new object[] { srp.Quantity, part.Id },
                        cancellationToken);

                    await _dbContext.Entry(part).ReloadAsync(cancellationToken);
                    part.StockStatus = part.StockQuantity > 0 ? PartStockStatus.InStock : PartStockStatus.OutOfStock;
                    var newStock = part.StockQuantity;
                    var oldStock = newStock - srp.Quantity;

                    var returnMovement = new StockMovement
                    {
                        PartId = part.Id,
                        MovementType = "JobCancellationReturn",
                        QuantityBefore = oldStock,
                        QuantityDelta = srp.Quantity,
                        QuantityAfter = newStock,
                        ReferenceType = "ServiceRequest",
                        ReferenceId = sr.Id,
                        ReferenceCode = sr.ReferenceCode,
                        Reason = $"Restored inventory due to cancellation of {sr.ReferenceCode}",
                        PerformedByUserId = _currentUserService.UserId,
                        PerformedByUserName = performerName,
                        CreatedAt = DateTime.UtcNow
                    };
                    _dbContext.StockMovements.Add(returnMovement);
                }
            }

            var auditLog = new AuditLog
            {
                EntityName = "ServiceRequest",
                EntityId = sr.Id,
                Action = $"Status updated to {request.Status} on {sr.ReferenceCode} by {performerName}.",
                PerformedByUserId = _currentUserService.UserId,
                CreatedAt = DateTime.UtcNow
            };
            _dbContext.AuditLogs.Add(auditLog);

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            if (isTechnician)
            {
                // Notify Admins
                try
                {
                    await _notificationService.CreateNotificationForAdminsAsync(
                        "ServiceRequestStatusUpdated",
                        "Service Request Status Updated",
                        $"{sr.ReferenceCode} status was updated to {request.Status} by {performerName}.",
                        "ServiceRequest",
                        sr.Id,
                        cancellationToken);
                }
                catch
                {
                    // Non-blocking notification
                }
            }

            return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.StatusUpdateFailed", $"Failed to update service request status: {ex.Message}"));
        }
    }

    public async Task<Result<ServiceRequestDto>> AssignStaffAsync(long id, AssignStaffDto request, CancellationToken cancellationToken = default)
    {
        if (_currentUserService.IsAuthenticated && !_currentUserService.IsAdmin)
        {
            return Result.Failure<ServiceRequestDto>(new Error("Auth.Forbidden", "Only administrators can assign staff members to service requests."));
        }

        var sr = await _dbContext.ServiceRequests
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .Include(s => s.Quotations)
            .Include(s => s.Invoices)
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

        // Idempotent duplicate assignment protection: If already assigned to this staff member, return success
        if (sr.AssignedStaffMemberId == staff.Id)
        {
            return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, staff));
        }

        sr.AssignedStaffMemberId = staff.Id;
        sr.AssignedStaffMember = staff;
        
        // Server-side Workflow Transition: Auto-transition to InspectionRequired upon staff assignment if currently PendingReview
        if (sr.Status == ServiceRequestStatus.PendingReview)
        {
            sr.Status = ServiceRequestStatus.InspectionRequired;
        }

        sr.UpdatedAt = DateTime.UtcNow;

        var auditLog = new AuditLog
        {
            EntityName = "ServiceRequest",
            EntityId = sr.Id,
            Action = $"Assigned technician {staff.StaffName} to {sr.ReferenceCode}.",
            PerformedByUserId = _currentUserService.UserId,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        // Persistent in-app notification to the assigned technician
        if (staff.UserId.HasValue)
        {
            await _notificationService.CreateNotificationForUserAsync(
                staff.UserId.Value,
                "ServiceJobAssigned",
                "New Service Job Assigned",
                $"{sr.ReferenceCode} has been assigned to you.",
                "ServiceRequest",
                sr.Id,
                cancellationToken);
        }

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, staff));
    }

    public async Task<Result<ServiceRequestDto>> StartWorkAsync(long id, CancellationToken cancellationToken = default)
    {
        var sr = await _dbContext.ServiceRequests
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .Include(s => s.Quotations)
            .Include(s => s.Invoices)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        var isAdmin = _currentUserService.IsAuthenticated && _currentUserService.IsAdmin;
        var isTechnician = _currentUserService.IsAuthenticated && _currentUserService.IsTechnician;

        // Ownership & Role Enforcement: Technician can only start their own assigned jobs
        if (isTechnician)
        {
            var isAssigned = sr.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                          || (sr.AssignedStaffMember != null && sr.AssignedStaffMember.UserId == _currentUserService.UserId);
            if (!isAssigned)
            {
                return Result.Failure<ServiceRequestDto>(new Error("Auth.Forbidden", "You are not authorized to start work on this service request."));
            }
        }
        else if (!isAdmin)
        {
            return Result.Failure<ServiceRequestDto>(new Error("Auth.Forbidden", "Unauthorized access."));
        }

        if (sr.Status == ServiceRequestStatus.Completed)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.AlreadyCompleted", "Cannot start work on an already completed service request."));
        }

        // Idempotent guard
        if (sr.Status == ServiceRequestStatus.InProgress)
        {
            return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
        }

        sr.Status = ServiceRequestStatus.InProgress;
        sr.UpdatedAt = DateTime.UtcNow;

        if (isAdmin)
        {
            var adminName = _currentUserService.Username ?? "Administrator";
            var auditLog = new AuditLog
            {
                EntityName = "ServiceRequest",
                EntityId = sr.Id,
                Action = $"ADMIN OVERRIDE by {adminName}: Field work started on {sr.ReferenceCode}. Status updated to InProgress.",
                PerformedByUserId = _currentUserService.UserId,
                CreatedAt = DateTime.UtcNow
            };
            _dbContext.AuditLogs.Add(auditLog);

            await _dbContext.SaveChangesAsync(cancellationToken);

            // Notify assigned technician
            if (sr.AssignedStaffMember?.UserId.HasValue == true)
            {
                await _notificationService.CreateNotificationForUserAsync(
                    sr.AssignedStaffMember.UserId.Value,
                    "AdminOverride",
                    "⚠️ Admin Started Work on Your Service Job",
                    $"An administrator initiated field work on {sr.ReferenceCode}.",
                    "ServiceRequest",
                    sr.Id,
                    cancellationToken);
            }
        }
        else
        {
            var techName = sr.AssignedStaffMember?.StaffName ?? _currentUserService.Username ?? "Technician";
            var auditLog = new AuditLog
            {
                EntityName = "ServiceRequest",
                EntityId = sr.Id,
                Action = $"Field work started on {sr.ReferenceCode} by {techName}. Status updated to InProgress.",
                PerformedByUserId = _currentUserService.UserId,
                CreatedAt = DateTime.UtcNow
            };
            _dbContext.AuditLogs.Add(auditLog);

            await _dbContext.SaveChangesAsync(cancellationToken);

            // Notify Admins that work has started
            await _notificationService.CreateNotificationForAdminsAsync(
                "TechnicianStartedWork",
                "Field Work Started",
                $"{techName} started work on {sr.ReferenceCode}.",
                "ServiceRequest",
                sr.Id,
                cancellationToken);
        }

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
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
            .Include(s => s.RequiredParts)
                .ThenInclude(p => p.Part)
            .Include(s => s.Quotations)
                .ThenInclude(q => q.Items)
                    .ThenInclude(i => i.Part)
            .Include(s => s.Invoices)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        var isAdmin = _currentUserService.IsAuthenticated && _currentUserService.IsAdmin;
        var isTechnician = _currentUserService.IsAuthenticated && _currentUserService.IsTechnician;

        // Tenancy check for Technician
        if (isTechnician)
        {
            var isAssigned = sr.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                          || (sr.AssignedStaffMember != null && sr.AssignedStaffMember.UserId == _currentUserService.UserId);
            if (!isAssigned)
            {
                return Result.Failure<ServiceRequestDto>(new Error("Auth.Forbidden", "You are not authorized to record diagnosis for this service request."));
            }
        }
        else if (!isAdmin)
        {
            return Result.Failure<ServiceRequestDto>(new Error("Auth.Forbidden", "Unauthorized access."));
        }

        // STRICT START GATE: Service request must be started or active before diagnosis can be recorded/edited
        if (sr.Status == ServiceRequestStatus.Completed)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.AlreadyCompleted", "Cannot modify diagnosis on a completed service request."));
        }
        if (sr.Status == ServiceRequestStatus.PendingReview || sr.Status == ServiceRequestStatus.InspectionRequired)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotStarted", "Service request must be started before diagnosis can be recorded."));
        }

        var isFirstTime = string.IsNullOrWhiteSpace(sr.DiagnosticFindings);
        var oldFindings = sr.DiagnosticFindings;
        var oldScope = sr.RecommendedScope;
        var oldHours = sr.EstimatedLaborHours;

        var newFindings = request.DiagnosticFindings.Trim();
        var newScope = request.RecommendedScope.Trim();
        var newHours = request.EstimatedLaborHours;

        sr.DiagnosticFindings = newFindings;
        sr.RecommendedScope = newScope;
        sr.EstimatedLaborHours = newHours;
        sr.DiagnosedAt = DateTime.UtcNow;
        sr.UpdatedAt = DateTime.UtcNow;

        var performerName = _currentUserService.Username ?? (isAdmin ? "Administrator" : "Technician");
        var auditMessage = FormatDiagnosisAuditMessage(sr, performerName, oldFindings, newFindings, oldScope, newScope, oldHours, newHours, isFirstTime);

        var auditLog = new AuditLog
        {
            EntityName = "ServiceRequest",
            EntityId = sr.Id,
            Action = auditMessage,
            PerformedByUserId = _currentUserService.UserId,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        if (isTechnician)
        {
            // Notify Admins
            var notifTitle = isFirstTime ? "On-Site Diagnosis Recorded" : "On-Site Diagnosis Updated";
            var notifMsg = isFirstTime 
                ? $"Diagnosis recorded for {sr.ReferenceCode} by {performerName}."
                : $"Diagnosis updated for {sr.ReferenceCode} by {performerName}.";

            await _notificationService.CreateNotificationForAdminsAsync(
                "ServiceRequestDiagnosed",
                notifTitle,
                notifMsg,
                "ServiceRequest",
                sr.Id,
                cancellationToken);
        }

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
    }

    public async Task<Result<ServiceRequestCompletionResultDto>> CompleteAndInvoiceAsync(long id, CompleteAndInvoiceServiceRequestDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.CompletionNotes))
        {
            return Result.Failure<ServiceRequestCompletionResultDto>(new Error("ServiceRequest.CompletionNotesRequired", "Completion notes / work performed summary is required to complete and invoice the job."));
        }

        var sr = await _dbContext.ServiceRequests
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .Include(s => s.RequiredParts)
                .ThenInclude(p => p.Part)
            .Include(s => s.Quotations)
                .ThenInclude(q => q.Items)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestCompletionResultDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        var isAdmin = _currentUserService.IsAuthenticated && _currentUserService.IsAdmin;
        var isTechnician = _currentUserService.IsAuthenticated && _currentUserService.IsTechnician;

        // Tenancy Check
        if (isTechnician)
        {
            var isAssigned = sr.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                          || (sr.AssignedStaffMember != null && sr.AssignedStaffMember.UserId == _currentUserService.UserId);
            if (!isAssigned)
            {
                return Result.Failure<ServiceRequestCompletionResultDto>(new Error("Auth.Forbidden", "You are not authorized to complete this service request."));
            }
        }
        else if (!isAdmin)
        {
            return Result.Failure<ServiceRequestCompletionResultDto>(new Error("Auth.Forbidden", "Unauthorized access."));
        }

        // Validate Status & Lifecycle Prerequisites
        if (sr.Status == ServiceRequestStatus.Completed)
        {
            return Result.Failure<ServiceRequestCompletionResultDto>(new Error("ServiceRequest.AlreadyCompleted", "This service request is already completed."));
        }
        if (sr.Status != ServiceRequestStatus.InProgress && sr.Status != ServiceRequestStatus.Quoted)
        {
            return Result.Failure<ServiceRequestCompletionResultDto>(new Error("ServiceRequest.NotStarted", "Service request must be started or quoted before creating the final invoice and completing."));
        }
        if (string.IsNullOrWhiteSpace(sr.DiagnosticFindings) && string.IsNullOrWhiteSpace(request.CompletionNotes))
        {
            return Result.Failure<ServiceRequestCompletionResultDto>(new Error("ServiceRequest.DiagnosisRequired", "On-site diagnostic findings and recommended scope must be recorded before completing this service request."));
        }

        // Database Authoritative Duplicate Invoice Protection
        var existingInvoice = await _dbContext.Invoices
            .AnyAsync(i => i.ServiceRequestId == id, cancellationToken);
        if (existingInvoice)
        {
            return Result.Failure<ServiceRequestCompletionResultDto>(new Error("ServiceRequest.AlreadyInvoiced", "A final invoice has already been generated for this service request."));
        }

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
            Quotation? quotation = null;
            var invoiceItems = new List<InvoiceItem>();
            decimal grossSubtotal = 0.00m;
            decimal discountAmount = Math.Max(0.00m, request.DiscountAmount);
            bool isVatApplied = request.IsVatApplied;
            decimal vatRate = isVatApplied ? (request.VatRate.HasValue && request.VatRate.Value > 0 ? request.VatRate.Value : (primaryCompany?.DefaultVatRate ?? 5.00m)) : 0.00m;

            var isQuickFix = sr.ServiceType == ServiceRequestType.QuickFix;

            // Auto-resolve active quotation if not explicitly specified on Normal Service
            if (!request.QuotationId.HasValue && !isQuickFix)
            {
                var autoActiveQuote = sr.Quotations
                    .OrderByDescending(q => q.CreatedAt)
                    .FirstOrDefault(q => q.Status == QuotationStatus.Sent || q.Status == QuotationStatus.Draft || q.Status == QuotationStatus.Approved || q.Status == QuotationStatus.Invoiced);
                if (autoActiveQuote != null)
                {
                    request = request with { QuotationId = autoActiveQuote.Id };
                }
                else
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Result.Failure<ServiceRequestCompletionResultDto>(new Error("ServiceRequest.QuotationRequired", "A Normal Service request requires an active quotation before generating the final invoice and completing the job."));
                }
            }

            if (request.QuotationId.HasValue)
            {
                // Always reload the latest authoritative quotation and its line items directly from the database
                quotation = await _dbContext.Quotations
                    .Include(q => q.Items)
                    .FirstOrDefaultAsync(q => q.Id == request.QuotationId.Value, cancellationToken);

                if (quotation is null)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Result.Failure<ServiceRequestCompletionResultDto>(new Error("Invoice.QuotationNotFound", $"Linked quotation with ID {request.QuotationId.Value} was not found."));
                }

                if (quotation.Status == QuotationStatus.Rejected)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Result.Failure<ServiceRequestCompletionResultDto>(new Error("Invoice.QuotationRejected", "Cannot generate final invoice from a rejected quotation."));
                }

                if (quotation.Status == QuotationStatus.Revised)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Result.Failure<ServiceRequestCompletionResultDto>(new Error("Invoice.CannotInvoiceSupersededQuotation", "Cannot generate final invoice from a superseded quotation revision. Please select the active revision."));
                }

                var isQuotationInvoicable = quotation.Status == QuotationStatus.Sent || quotation.Status == QuotationStatus.Draft || quotation.Status == QuotationStatus.Approved || quotation.Status == QuotationStatus.Invoiced;
                if (!isQuotationInvoicable)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Result.Failure<ServiceRequestCompletionResultDto>(new Error("Invoice.InvalidQuotationStatus", $"Quotation {quotation.QuotationNumber} has an invalid status ({quotation.Status}) and cannot be converted into an invoice."));
                }

                if (quotation.Items is null || quotation.Items.Count == 0)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Result.Failure<ServiceRequestCompletionResultDto>(new Error("Invoice.EmptyQuotationItems", "Linked quotation has no line items."));
                }

                // Map all quotation items directly and faithfully to invoice items
                foreach (var qi in quotation.Items.OrderBy(i => i.SortOrder).ThenBy(i => i.Id))
                {
                    invoiceItems.Add(new InvoiceItem
                    {
                        PartId = qi.PartId,
                        ItemDescription = qi.ItemDescription,
                        Quantity = qi.Quantity > 0 ? qi.Quantity : 1,
                        UnitPrice = qi.UnitPrice > 0 ? qi.UnitPrice : qi.TotalPrice,
                        TotalPrice = qi.TotalPrice
                    });
                }

                // Server-authoritative calculations derived from the approved quotation
                grossSubtotal = invoiceItems.Sum(i => i.TotalPrice);
                discountAmount = quotation.DiscountAmount > 0 ? quotation.DiscountAmount : Math.Max(0.00m, request.DiscountAmount);
                isVatApplied = quotation.IsVatApplied;
                vatRate = isVatApplied ? (quotation.VatRate > 0 ? quotation.VatRate : (request.VatRate ?? 5.00m)) : 0.00m;
                quotation.Status = QuotationStatus.Invoiced;
            }
            else
            {
                // Direct on-site Service Invoicing from parts + labor
                var laborCharge = Math.Max(0.00m, request.LaborCharge);
                if (laborCharge > 0)
                {
                    invoiceItems.Add(new InvoiceItem
                    {
                        PartId = null,
                        ItemDescription = "Labor & Field Technical Service Charge",
                        Quantity = 1,
                        UnitPrice = laborCharge,
                        TotalPrice = laborCharge
                    });
                }

                // Consumed parts from ServiceRequest (Zero re-deduction: already consumed upon addition)
                foreach (var srp in sr.RequiredParts.Where(p => p.Quantity > 0))
                {
                    invoiceItems.Add(new InvoiceItem
                    {
                        PartId = srp.PartId,
                        ItemDescription = !string.IsNullOrWhiteSpace(srp.PartName) ? $"{srp.PartName} ({srp.PartNumber})" : (!string.IsNullOrWhiteSpace(srp.Description) ? srp.Description : "Spare Part"),
                        Quantity = srp.Quantity,
                        UnitPrice = srp.UnitPrice,
                        TotalPrice = srp.TotalPrice
                    });
                }

                if (invoiceItems.Count == 0)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Result.Failure<ServiceRequestCompletionResultDto>(new Error("Invoice.EmptyItems", "Cannot create invoice with zero labor and zero spare parts. Please specify labor charge or add parts."));
                }

                grossSubtotal = invoiceItems.Sum(i => i.TotalPrice);
            }

            if (discountAmount > grossSubtotal)
            {
                await transaction.RollbackAsync(cancellationToken);
                return Result.Failure<ServiceRequestCompletionResultDto>(new Error("Invoice.DiscountTooLarge", "Discount amount cannot exceed gross subtotal."));
            }

            var taxableSubtotal = Math.Max(0.00m, grossSubtotal - discountAmount);
            var vatAmount = isVatApplied ? Math.Round(taxableSubtotal * (vatRate / 100m), 2, MidpointRounding.AwayFromZero) : 0.00m;
            var grandTotal = taxableSubtotal + vatAmount;

            var currentYear = DateTime.UtcNow.Year;
            var invoiceNumber = await _documentSequenceService.GetNextInvoiceNumberAsync(currentYear, cancellationToken);

            var issuedAt = DateTime.UtcNow;
            var dueDate = issuedAt.AddDays(30);

            var customerNameSnap = quotation?.CustomerNameSnapshot ?? sr.ContactPerson ?? (sr.Customer != null ? $"{sr.Customer.FirstName} {sr.Customer.LastName}".Trim() : sr.BusinessName);
            var companyNameSnap = quotation?.CompanyNameSnapshot ?? sr.BusinessName ?? sr.Customer?.Company?.CompanyName;
            var phoneSnap = quotation?.PhoneSnapshot ?? sr.CustomerPhone ?? sr.Customer?.Phone;
            var addressSnap = quotation?.ServiceAddressSnapshot ?? sr.ServiceAddress ?? sr.Customer?.Company?.Address;
            var equipSnap = quotation?.EquipmentSummarySnapshot ?? (sr.Equipment != null 
                ? $"{sr.Equipment.Brand} {sr.Equipment.Model} ({sr.Equipment.SerialNumber})" 
                : (!string.IsNullOrWhiteSpace(sr.EquipmentType) ? $"{sr.EquipmentType} {sr.EquipmentModel}".Trim() : null));
            var techSnap = quotation?.TechnicianNameSnapshot ?? sr.AssignedStaffMember?.StaffName;

            string createdByName;
            long? createdByUserId = _currentUserService.UserId;
            long? preparedByStaffId = null;

            if (isTechnician)
            {
                var techStaff = await _dbContext.StaffMembers.AsNoTracking().FirstOrDefaultAsync(s => s.Id == _currentUserService.StaffMemberId || s.UserId == _currentUserService.UserId, cancellationToken);
                createdByName = techStaff?.StaffName ?? _currentUserService.Username ?? "Technician";
                preparedByStaffId = techStaff?.Id ?? sr.AssignedStaffMemberId ?? quotation?.PreparedByStaffId;
            }
            else
            {
                var adminUser = createdByUserId.HasValue
                    ? await _dbContext.Users.Include(u => u.StaffMember).AsNoTracking().FirstOrDefaultAsync(u => u.Id == createdByUserId.Value, cancellationToken)
                    : null;
                createdByName = adminUser?.StaffMember?.StaffName ?? _currentUserService.Username ?? "Administrator";
                preparedByStaffId = sr.AssignedStaffMemberId ?? quotation?.PreparedByStaffId;
            }

            const string signatoryName = "Admin";
            const string signatoryDesignation = "";

            var approvedByUserId = quotation?.ApprovedByUserId ?? (!isTechnician ? createdByUserId : (long?)null);
            var approvedByName = "Admin";
            var approvedAt = quotation?.ApprovedAt ?? issuedAt;

            var invoice = new Invoice
            {
                InvoiceNumber = invoiceNumber,
                QuotationId = quotation?.Id,
                ServiceRequestId = sr.Id,
                InvoiceType = InvoiceType.Standard,
                Status = InvoiceStatus.Issued,
                PaymentTerms = !string.IsNullOrWhiteSpace(request.PaymentTerms) ? request.PaymentTerms : (quotation?.PaymentTerms ?? string.Empty),
                CurrencyCode = quotation?.CurrencyCode ?? "AED",
                Subtotal = grossSubtotal,
                DiscountAmount = discountAmount,
                TaxableSubtotal = taxableSubtotal,
                IsVatApplied = isVatApplied,
                VatRate = vatRate,
                VatAmount = vatAmount,
                GrandTotal = grandTotal,
                AmountPaid = 0.00m,
                BalanceDue = grandTotal,
                IssuedAt = issuedAt,
                DueDate = dueDate,
                FinalizedAt = null,
                WarrantyDuration = request.WarrantyDuration ?? quotation?.WarrantyDuration ?? 0,
                WarrantyUnit = !string.IsNullOrWhiteSpace(request.WarrantyUnit) ? request.WarrantyUnit : (quotation?.WarrantyUnit ?? string.Empty),
                WarrantyDescription = !string.IsNullOrWhiteSpace(request.WarrantyDescription) ? request.WarrantyDescription : (quotation?.WarrantyDescription ?? string.Empty),
                ScopeSummary = request.CompletionNotes ?? string.Empty,
                Notes = quotation?.Notes ?? $"Field service completed on {sr.ReferenceCode}.",

                CreatedByUserId = createdByUserId,
                CreatedByName = createdByName,
                IssuedByUserId = createdByUserId,
                IssuedByName = createdByName,
                PreparedByStaffId = preparedByStaffId,
                ApprovedByUserId = approvedByUserId,
                ApprovedByName = approvedByName,
                ApprovedAt = approvedAt,
                SignatoryName = signatoryName,
                SignatoryDesignation = signatoryDesignation,

                CustomerNameSnapshot = customerNameSnap,
                CompanyNameSnapshot = companyNameSnap,
                PhoneSnapshot = phoneSnap,
                ServiceAddressSnapshot = addressSnap,
                EquipmentSummarySnapshot = equipSnap,
                TechnicianNameSnapshot = techSnap,

                ReviewedByStaffId = quotation?.ReviewedByStaffId,
                ApprovedByStaffId = quotation?.ApprovedByStaffId,

                CreatedAt = issuedAt,
                Items = invoiceItems
            };

            // Immediate on-site payment processing (supports Full, Partial, or None)
            if (request.ImmediatePayment != null)
            {
                if (request.ImmediatePayment.Amount < 0)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Result.Failure<ServiceRequestCompletionResultDto>(new Error("Invoice.InvalidPaymentAmount", "Immediate payment amount cannot be negative."));
                }

                if (request.ImmediatePayment.Amount > grandTotal)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Result.Failure<ServiceRequestCompletionResultDto>(new Error("Invoice.PaymentExceedsTotal", $"Immediate payment amount ({request.ImmediatePayment.Amount:N2} AED) cannot exceed the invoice grand total ({grandTotal:N2} AED)."));
                }

                if (request.ImmediatePayment.Amount > 0)
                {
                    var payAmount = request.ImmediatePayment.Amount;
                    var paymentMethod = !string.IsNullOrWhiteSpace(request.ImmediatePayment.PaymentMethod) ? request.ImmediatePayment.PaymentMethod : "Cash";

                    var payment = new InvoicePayment
                    {
                        Invoice = invoice,
                        Amount = payAmount,
                        PaymentMethod = paymentMethod,
                        PaymentDate = request.ImmediatePayment.PaymentDate ?? DateTime.UtcNow,
                        PaymentReference = request.ImmediatePayment.PaymentReference,
                        Notes = request.ImmediatePayment.Notes ?? "Immediate field settlement upon job completion.",
                        CreatedAt = DateTime.UtcNow
                    };

                    invoice.Payments.Add(payment);
                    invoice.AmountPaid = payAmount;
                    invoice.BalanceDue = Math.Max(0.00m, grandTotal - payAmount);
                    invoice.Status = invoice.BalanceDue == 0.00m ? InvoiceStatus.Paid : InvoiceStatus.PartiallyPaid;
                }
            }

            _dbContext.Invoices.Add(invoice);

            // Record Equipment Service History if equipment present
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
                        PerformedByUserId = _currentUserService.UserId ?? 1,
                        VisitDate = DateTime.UtcNow,
                        WorkSummary = !string.IsNullOrWhiteSpace(request.CompletionNotes) ? request.CompletionNotes : "Service completed."
                    };
                    _dbContext.EquipmentServiceHistories.Add(serviceHistory);
                }
            }

            // Transition Service Request to Completed
            sr.Status = ServiceRequestStatus.Completed;
            sr.ClosedAt = DateTime.UtcNow;
            sr.UpdatedAt = DateTime.UtcNow;

            // Audit Logs
            var invoiceAuditLog = new AuditLog
            {
                EntityName = "Invoice",
                EntityId = invoice.Id,
                Action = $"Final Invoice {invoiceNumber} created and linked to completed Service Request {sr.ReferenceCode} with total AED {grandTotal:F2} by {createdByName}.",
                PerformedByUserId = _currentUserService.UserId,
                CreatedAt = DateTime.UtcNow
            };
            _dbContext.AuditLogs.Add(invoiceAuditLog);

            var srAuditLog = new AuditLog
            {
                EntityName = "ServiceRequest",
                EntityId = sr.Id,
                Action = $"Service Request {sr.ReferenceCode} completed with final invoice {invoiceNumber} by {createdByName}.",
                PerformedByUserId = _currentUserService.UserId,
                CreatedAt = DateTime.UtcNow
            };
            _dbContext.AuditLogs.Add(srAuditLog);

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            // Notifications
            if (isTechnician)
            {
                await _notificationService.CreateNotificationForAdminsAsync(
                    "ServiceJobCompletedAndInvoiced",
                    "Job Completed & Invoiced",
                    $"{createdByName} completed {sr.ReferenceCode} and created invoice {invoiceNumber} (AED {grandTotal:F2}).",
                    "ServiceRequest",
                    sr.Id,
                    cancellationToken);
            }

            var mappedSr = MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember);
            var mappedInvoice = InvoiceService.MapToDto(invoice, primaryCompany);

            return Result.Success(new ServiceRequestCompletionResultDto(mappedSr, mappedInvoice));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<ServiceRequestCompletionResultDto>(new Error("ServiceRequest.CompletionFailed", $"An unexpected error occurred while completing and invoicing the service request: {ex.Message}"));
        }
    }

    public async Task<Result<QuickFixResultDto>> CompleteAsQuickFixAsync(long id, CompleteAsQuickFixDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.ScopeOfWork))
        {
            return Result.Failure<QuickFixResultDto>(new Error("QuickFix.EmptyScope", "Scope of work is required for Quick Fix jobs."));
        }

        var isTechnician = _currentUserService.IsAuthenticated && _currentUserService.IsTechnician;
        var currentStaffId = _currentUserService.StaffMemberId;

        var sr = await _dbContext.ServiceRequests
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Quotations)
                .ThenInclude(q => q.Items)
            .Include(s => s.Invoices)
                .ThenInclude(i => i.Payments)
            .Include(s => s.RequiredParts)
                .ThenInclude(p => p.Part)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<QuickFixResultDto>(new Error("ServiceRequest.NotFound", $"Service request with ID {id} was not found."));
        }

        if (isTechnician && currentStaffId.HasValue && sr.AssignedStaffMemberId.HasValue && sr.AssignedStaffMemberId.Value != currentStaffId.Value)
        {
            return Result.Failure<QuickFixResultDto>(new Error("ServiceRequest.Forbidden", "You are not assigned to this service request."));
        }

        if (sr.Status == ServiceRequestStatus.Completed)
        {
            return Result.Failure<QuickFixResultDto>(new Error("ServiceRequest.AlreadyCompleted", "Service request is already completed."));
        }

        var hasExistingActiveInvoice = sr.Invoices.Any(i => i.Status != InvoiceStatus.Cancelled);
        if (hasExistingActiveInvoice)
        {
            return Result.Failure<QuickFixResultDto>(new Error("ServiceRequest.AlreadyInvoiced", "A final invoice has already been generated for this service request and cannot be converted to Quick Fix."));
        }

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
            var actorName = _currentUserService.Username ?? "Technician";

            // 1. Invalidate / Supersede eligible active quotations on the Service Request
            foreach (var q in sr.Quotations.Where(q => q.Status != QuotationStatus.Rejected && q.Status != QuotationStatus.Revised && q.Status != QuotationStatus.Invoiced))
            {
                q.Status = QuotationStatus.Revised; // Displays as "Superseded" in UI
                q.Notes = string.IsNullOrWhiteSpace(q.Notes) 
                    ? "Superseded by Quick Fix conversion." 
                    : $"{q.Notes} | Superseded by Quick Fix conversion.";
                q.UpdatedAt = DateTime.UtcNow;
            }

            // 2. Prepare Invoice Items & Handle Inventory Consumption
            var invoiceItems = new List<InvoiceItem>();
            var stockMovements = new List<StockMovement>();

            // Labor item
            var laborCharge = Math.Max(0.00m, request.LaborCharge);
            if (laborCharge > 0)
            {
                invoiceItems.Add(new InvoiceItem
                {
                    PartId = null,
                    ItemDescription = "Quick Fix Labor & Technical Service Charge",
                    Quantity = 1,
                    UnitPrice = laborCharge,
                    TotalPrice = laborCharge
                });
            }

            // Parts processing
            if (request.Parts != null && request.Parts.Count > 0)
            {
                foreach (var partDto in request.Parts)
                {
                    if (string.IsNullOrWhiteSpace(partDto.ItemDescription))
                    {
                        await transaction.RollbackAsync(cancellationToken);
                        return Result.Failure<QuickFixResultDto>(new Error("QuickFix.InvalidPartDescription", "Part item description is required."));
                    }
                    if (partDto.Quantity <= 0)
                    {
                        await transaction.RollbackAsync(cancellationToken);
                        return Result.Failure<QuickFixResultDto>(new Error("QuickFix.InvalidQuantity", "Part quantity must be greater than zero."));
                    }
                    if (partDto.UnitPrice < 0)
                    {
                        await transaction.RollbackAsync(cancellationToken);
                        return Result.Failure<QuickFixResultDto>(new Error("QuickFix.InvalidUnitPrice", "Part unit price cannot be negative."));
                    }

                    var lineTotal = Math.Round(partDto.Quantity * partDto.UnitPrice, 2, MidpointRounding.AwayFromZero);
                    invoiceItems.Add(new InvoiceItem
                    {
                        PartId = partDto.PartId,
                        ItemDescription = partDto.ItemDescription.Trim(),
                        Quantity = partDto.Quantity,
                        UnitPrice = partDto.UnitPrice,
                        TotalPrice = lineTotal
                    });

                    if (partDto.PartId.HasValue)
                    {
                        var part = await _dbContext.Parts.AsNoTracking().FirstOrDefaultAsync(p => p.Id == partDto.PartId.Value && p.IsActive, cancellationToken);
                        if (part is null)
                        {
                            await transaction.RollbackAsync(cancellationToken);
                            return Result.Failure<QuickFixResultDto>(new Error("QuickFix.PartNotFound", $"Referenced part ID {partDto.PartId.Value} was not found or is inactive."));
                        }

                        // Check if this part was ALREADY consumed/attached to sr.RequiredParts
                        var existingSrp = sr.RequiredParts.FirstOrDefault(p => p.PartId == partDto.PartId.Value);
                        int additionalQtyToDeduct = partDto.Quantity;
                        if (existingSrp != null)
                        {
                            // Already deducted existingSrp.Quantity when added to SR
                            additionalQtyToDeduct = Math.Max(0, partDto.Quantity - existingSrp.Quantity);
                            existingSrp.Quantity = partDto.Quantity;
                            existingSrp.UnitPrice = partDto.UnitPrice;
                            existingSrp.TotalPrice = lineTotal;
                            existingSrp.UpdatedAt = DateTime.UtcNow;
                        }
                        else
                        {
                            // Add new ServiceRequestPart record
                            var srp = new ServiceRequestPart
                            {
                                ServiceRequestId = sr.Id,
                                PartId = part.Id,
                                PartSource = "Catalog",
                                PartNumber = part.PartNumber,
                                PartName = part.PartName,
                                Description = part.Description,
                                Quantity = partDto.Quantity,
                                UnitPrice = partDto.UnitPrice,
                                TotalPrice = lineTotal,
                                Notes = "Consumed during Quick Fix conversion",
                                CreatedAt = DateTime.UtcNow,
                                UpdatedAt = DateTime.UtcNow
                            };
                            _dbContext.ServiceRequestParts.Add(srp);
                        }

                        if (additionalQtyToDeduct > 0)
                        {
                            var rowsAffected = await _dbContext.Database.ExecuteSqlRawAsync(
                                "UPDATE `parts` SET `stock_quantity` = `stock_quantity` - {0}, `updated_at` = UTC_TIMESTAMP() WHERE `id` = {1} AND `stock_quantity` >= {0} AND `is_active` = 1",
                                new object[] { additionalQtyToDeduct, part.Id },
                                cancellationToken);

                            if (rowsAffected == 0)
                            {
                                await transaction.RollbackAsync(cancellationToken);
                                return Result.Failure<QuickFixResultDto>(new Error("Part.InsufficientStock", $"Insufficient stock for {part.PartName}. Available inventory was allocated or is insufficient."));
                            }

                            var updatedPart = await _dbContext.Parts.FirstOrDefaultAsync(p => p.Id == part.Id, cancellationToken);
                            if (updatedPart != null)
                            {
                                updatedPart.StockStatus = updatedPart.StockQuantity > 0 ? PartStockStatus.InStock : PartStockStatus.OutOfStock;
                            }
                            var newStock = updatedPart?.StockQuantity ?? 0;
                            var oldStock = newStock + additionalQtyToDeduct;

                            stockMovements.Add(new StockMovement
                            {
                                PartId = part.Id,
                                MovementType = "QuickFixConsumption",
                                QuantityBefore = oldStock,
                                QuantityDelta = -additionalQtyToDeduct,
                                QuantityAfter = newStock,
                                ReferenceType = "ServiceRequest",
                                ReferenceId = sr.Id,
                                ReferenceCode = sr.ReferenceCode,
                                Reason = $"Quick Fix conversion consumption: {part.PartName} (x{additionalQtyToDeduct}) on {sr.ReferenceCode}",
                                PerformedByUserId = _currentUserService.UserId,
                                PerformedByUserName = actorName,
                                CreatedAt = DateTime.UtcNow
                            });
                        }
                    }
                }
            }

            if (invoiceItems.Count == 0)
            {
                await transaction.RollbackAsync(cancellationToken);
                return Result.Failure<QuickFixResultDto>(new Error("QuickFix.EmptyItems", "Quick Fix must include at least a labor charge or one spare part line item."));
            }

            // 3. Financial calculations
            var grossSubtotal = invoiceItems.Sum(i => i.TotalPrice);
            var discountAmount = Math.Max(0.00m, request.DiscountAmount);
            if (discountAmount > grossSubtotal)
            {
                await transaction.RollbackAsync(cancellationToken);
                return Result.Failure<QuickFixResultDto>(new Error("QuickFix.DiscountTooLarge", "Discount amount cannot exceed gross subtotal."));
            }

            var taxableSubtotal = Math.Max(0.00m, grossSubtotal - discountAmount);
            var isVatApplied = request.IsVatApplied;
            var vatRate = isVatApplied ? (request.VatRate.HasValue && request.VatRate.Value > 0 ? request.VatRate.Value : (primaryCompany?.DefaultVatRate ?? 5.00m)) : 0.00m;
            var vatAmount = isVatApplied ? Math.Round(taxableSubtotal * (vatRate / 100m), 2, MidpointRounding.AwayFromZero) : 0.00m;
            var grandTotal = taxableSubtotal + vatAmount;

            var currentYear = DateTime.UtcNow.Year;
            var invCountThisYear = await _dbContext.Invoices.CountAsync(i => i.CreatedAt.Year == currentYear, cancellationToken);
            var invoiceNumber = $"INV-{currentYear}-{(invCountThisYear + 1):D4}";
            var issuedAt = DateTime.UtcNow;

            long? assignedStaffId = sr.AssignedStaffMemberId;
            if (isTechnician && currentStaffId.HasValue)
            {
                assignedStaffId = currentStaffId.Value;
            }

            var staffMember = assignedStaffId.HasValue 
                ? await _dbContext.StaffMembers.FirstOrDefaultAsync(s => s.Id == assignedStaffId.Value, cancellationToken)
                : sr.AssignedStaffMember;

            // 4. Create Quick Fix Invoice linked directly to existing SR
            var invoice = new Invoice
            {
                InvoiceNumber = invoiceNumber,
                QuotationId = null,
                ServiceRequestId = sr.Id,
                InvoiceType = InvoiceType.QuickFix,
                Status = InvoiceStatus.Issued,
                PaymentTerms = !string.IsNullOrWhiteSpace(request.PaymentTerms) ? request.PaymentTerms : "Immediate Payment",
                CurrencyCode = primaryCompany?.DefaultCurrency ?? "AED",
                Subtotal = grossSubtotal,
                DiscountAmount = discountAmount,
                TaxableSubtotal = taxableSubtotal,
                IsVatApplied = isVatApplied,
                VatRate = vatRate,
                VatAmount = vatAmount,
                GrandTotal = grandTotal,
                AmountPaid = 0.00m,
                BalanceDue = grandTotal,
                IssuedAt = issuedAt,
                DueDate = issuedAt.AddDays(30),
                FinalizedAt = issuedAt,
                WarrantyDuration = 30,
                WarrantyUnit = "Days",
                WarrantyDescription = "Standard Quick Fix service warranty",
                ScopeSummary = request.ScopeOfWork,
                Notes = request.Notes,
                PreparedByStaffId = assignedStaffId,
                CreatedByName = staffMember?.StaffName ?? actorName,
                ApprovedByName = "Admin",
                SignatoryName = "Admin",
                SignatoryDesignation = string.Empty,
                CustomerNameSnapshot = sr.ContactPerson ?? (sr.Customer != null ? $"{sr.Customer.FirstName} {sr.Customer.LastName}".Trim() : sr.BusinessName),
                CompanyNameSnapshot = sr.BusinessName ?? sr.Customer?.Company?.CompanyName,
                PhoneSnapshot = sr.CustomerPhone ?? sr.Customer?.Phone,
                ServiceAddressSnapshot = sr.ServiceAddress ?? sr.Customer?.Company?.Address,
                TechnicianNameSnapshot = staffMember?.StaffName ?? actorName,
                CreatedAt = issuedAt,
                Items = invoiceItems
            };

            _dbContext.Invoices.Add(invoice);
            await _dbContext.SaveChangesAsync(cancellationToken);

            // 5. Process Immediate Payment if collected
            if (request.ImmediatePayment != null && request.ImmediatePayment.Amount > 0)
            {
                if (request.ImmediatePayment.Amount > grandTotal)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Result.Failure<QuickFixResultDto>(new Error("QuickFix.PaymentExceedsTotal", "Immediate payment cannot exceed grand total."));
                }

                var payment = new InvoicePayment
                {
                    InvoiceId = invoice.Id,
                    Amount = request.ImmediatePayment.Amount,
                    PaymentDate = DateTime.UtcNow,
                    PaymentMethod = !string.IsNullOrWhiteSpace(request.ImmediatePayment.PaymentMethod) ? request.ImmediatePayment.PaymentMethod : "Cash",
                    PaymentReference = request.ImmediatePayment.PaymentReference,
                    Notes = request.ImmediatePayment.Notes ?? "Quick Fix conversion payment.",
                    CreatedAt = DateTime.UtcNow
                };

                _dbContext.InvoicePayments.Add(payment);

                invoice.AmountPaid = request.ImmediatePayment.Amount;
                invoice.BalanceDue = Math.Max(0.00m, grandTotal - invoice.AmountPaid);
                invoice.Status = invoice.AmountPaid >= grandTotal ? InvoiceStatus.Paid : InvoiceStatus.PartiallyPaid;

                await _dbContext.SaveChangesAsync(cancellationToken);
            }

            // Link StockMovements with ReferenceId and ReferenceCode
            foreach (var sm in stockMovements)
            {
                sm.ReferenceId = invoice.Id;
                sm.ReferenceCode = invoice.InvoiceNumber;
            }
            if (stockMovements.Count > 0)
            {
                _dbContext.StockMovements.AddRange(stockMovements);
            }

            // 6. Update the existing Service Request in-place
            var wasAlreadyQuickFix = sr.ServiceType == ServiceRequestType.QuickFix;
            sr.ServiceType = ServiceRequestType.QuickFix;
            sr.Status = ServiceRequestStatus.Completed;
            sr.ClosedAt = DateTime.UtcNow;
            sr.RecommendedScope = request.ScopeOfWork;
            sr.DiagnosticFindings = !string.IsNullOrWhiteSpace(sr.DiagnosticFindings) 
                ? sr.DiagnosticFindings 
                : (wasAlreadyQuickFix ? "Quick Fix on-site execution" : "Converted to Quick Fix on-site execution");
            sr.UpdatedAt = DateTime.UtcNow;

            // 7. Audit Log
            var auditAction = wasAlreadyQuickFix
                ? $"Completed Quick Fix Service Request {sr.ReferenceCode} with invoice {invoice.InvoiceNumber} for AED {grandTotal:N2}. Paid: AED {invoice.AmountPaid:N2} via {(invoice.Payments.FirstOrDefault()?.PaymentMethod ?? "Deferred Terms")}."
                : $"Converted Service Request {sr.ReferenceCode} from Standard Service to Quick Fix and completed with invoice {invoice.InvoiceNumber} for AED {grandTotal:N2}. Paid: AED {invoice.AmountPaid:N2} via {(invoice.Payments.FirstOrDefault()?.PaymentMethod ?? "Deferred Terms")}.";

            _dbContext.AuditLogs.Add(new AuditLog
            {
                EntityName = "ServiceRequest",
                EntityId = sr.Id,
                Action = auditAction,
                PerformedByUserId = _currentUserService.UserId,
                CreatedAt = DateTime.UtcNow
            });

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            // 8. Notifications
            if (isTechnician)
            {
                var notifTitle = wasAlreadyQuickFix ? "Quick Fix Completed & Invoiced" : "Job Converted & Invoiced as Quick Fix";
                var notifMsg = wasAlreadyQuickFix
                    ? $"{actorName} completed Quick Fix {sr.ReferenceCode} and created invoice {invoiceNumber} (AED {grandTotal:F2})."
                    : $"{actorName} converted {sr.ReferenceCode} to Quick Fix and created invoice {invoiceNumber} (AED {grandTotal:F2}).";

                await _notificationService.CreateNotificationForAdminsAsync(
                    "ServiceJobCompletedAndInvoiced",
                    notifTitle,
                    notifMsg,
                    "ServiceRequest",
                    sr.Id,
                    cancellationToken);
            }

            // 9. Return Result
            invoice.ServiceRequest = sr;
            invoice.PreparedByStaff = staffMember;
            var updatedSrDto = MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember);
            var updatedInvDto = InvoiceService.MapToDto(invoice, primaryCompany);
            return Result.Success(new QuickFixResultDto(updatedSrDto, updatedInvDto));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<QuickFixResultDto>(new Error("ServiceRequest.ConversionFailed", $"Failed to complete Quick Fix conversion: {ex.Message}"));
        }
    }

    public async Task<Result<ServiceRequestDto>> CompleteAsync(long id, CompleteServiceRequestDto request, CancellationToken cancellationToken = default)
    {
        return await FinishWorkAsync(id, request, cancellationToken);
    }

    public async Task<Result<ServiceRequestDto>> FinishWorkAsync(long id, CompleteServiceRequestDto? request = null, CancellationToken cancellationToken = default)
    {
        // Normal service requests MUST complete through the Create Final Invoice & Complete Job workflow
        return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.InvoiceRequired", "Normal service requests must be completed through the Create Final Invoice & Complete Job workflow."));
    }

    public async Task<Result<IReadOnlyList<ServiceRequestActivityDto>>> GetActivitiesAsync(long id, CancellationToken cancellationToken = default)
    {
        var sr = await _dbContext.ServiceRequests
            .AsNoTracking()
            .Include(s => s.AssignedStaffMember)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<IReadOnlyList<ServiceRequestActivityDto>>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        // Tenancy check for Technician
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAssigned = sr.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                          || (sr.AssignedStaffMember != null && sr.AssignedStaffMember.UserId == _currentUserService.UserId);
            if (!isAssigned)
            {
                return Result.Failure<IReadOnlyList<ServiceRequestActivityDto>>(new Error("Auth.Forbidden", "You are not authorized to view activity for this service request."));
            }
        }

        var logs = await _dbContext.AuditLogs
            .AsNoTracking()
            .Include(a => a.PerformedByUser)
            .Where(a => a.EntityName == "ServiceRequest" && a.EntityId == id)
            .OrderByDescending(a => a.CreatedAt)
            .ThenByDescending(a => a.Id)
            .ToListAsync(cancellationToken);

        var dtos = logs.Select(a =>
        {
            var isOverride = a.Action.StartsWith("ADMIN OVERRIDE", StringComparison.OrdinalIgnoreCase);
            string? reason = null;
            if (isOverride && a.Action.Contains("Reason:"))
            {
                var parts = a.Action.Split("Reason:", StringSplitOptions.None);
                if (parts.Length > 1)
                {
                    reason = parts[1].Trim().Trim('"');
                }
            }

            return new ServiceRequestActivityDto
            {
                Id = a.Id,
                Action = a.Action,
                PerformedByUsername = a.PerformedByUser?.Username ?? "System",
                PerformedByRole = a.PerformedByUser?.Role ?? "Admin",
                IsOverride = isOverride,
                OverrideReason = reason,
                CreatedAt = a.CreatedAt
            };
        }).ToList();

        return Result.Success<IReadOnlyList<ServiceRequestActivityDto>>(dtos);
    }

    public async Task<Result<ServiceRequestDto>> AdminOverrideAsync(long id, AdminOverrideRequestDto request, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || !_currentUserService.IsAdmin)
        {
            return Result.Failure<ServiceRequestDto>(new Error("Auth.Forbidden", "Only administrators can perform workflow overrides."));
        }

        if (string.IsNullOrWhiteSpace(request.OverrideReason))
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.OverrideReasonRequired", "An explicit override reason is mandatory for administrative interventions."));
        }

        if (!request.Confirmed)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.ConfirmationRequired", "Explicit confirmation is required to perform an administrative override on this service request."));
        }

        var sr = await _dbContext.ServiceRequests
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .Include(s => s.RequiredParts)
                .ThenInclude(p => p.Part)
            .Include(s => s.Quotations)
                .ThenInclude(q => q.Items)
                    .ThenInclude(i => i.Part)
            .Include(s => s.Invoices)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        var oldStatus = sr.Status;
        string actionDesc;

        switch (request.Action)
        {
            case AdminOverrideAction.OverrideCompletion:
                sr.Status = ServiceRequestStatus.Completed;
                sr.ClosedAt = DateTime.UtcNow;
                actionDesc = "Service marked as COMPLETED via Admin Override";
                break;

            case AdminOverrideAction.CancelServiceRequest:
                sr.Status = ServiceRequestStatus.Cancelled;
                sr.ClosedAt = DateTime.UtcNow;
                actionDesc = "Service Request CANCELLED via Admin Override";
                break;

            case AdminOverrideAction.ForceWorkInProgress:
                sr.Status = ServiceRequestStatus.InProgress;
                actionDesc = "Status updated to WORK IN PROGRESS via Admin Override";
                break;

            case AdminOverrideAction.HoldServiceRequest:
                sr.Status = ServiceRequestStatus.OnHold;
                actionDesc = "Service placed ON HOLD via Admin Override";
                break;

            case AdminOverrideAction.RevertToAssigned:
                sr.Status = ServiceRequestStatus.InspectionRequired;
                actionDesc = "Status reverted to TECHNICIAN ASSIGNED via Admin Override";
                break;

            case AdminOverrideAction.UnassignAndReset:
                sr.AssignedStaffMemberId = null;
                sr.Status = ServiceRequestStatus.PendingReview;
                actionDesc = "Technician unassigned and ticket reset to AWAITING ASSIGNMENT via Admin Override";
                break;

            case AdminOverrideAction.RecordDiagnosis:
                if (!string.IsNullOrWhiteSpace(request.DiagnosticFindings))
                {
                    sr.DiagnosticFindings = request.DiagnosticFindings.Trim();
                }
                if (!string.IsNullOrWhiteSpace(request.RecommendedScope))
                {
                    sr.RecommendedScope = request.RecommendedScope.Trim();
                }
                if (request.EstimatedLaborHours.HasValue)
                {
                    sr.EstimatedLaborHours = request.EstimatedLaborHours.Value;
                }
                sr.DiagnosedAt = DateTime.UtcNow;
                if (sr.Status == ServiceRequestStatus.PendingReview || sr.Status == ServiceRequestStatus.InspectionRequired)
                {
                    sr.Status = ServiceRequestStatus.InProgress;
                }
                actionDesc = "Diagnostic findings recorded via Admin Override";
                break;

            default:
                return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.InvalidOverrideAction", "The specified admin override action is not permitted."));
        }

        sr.UpdatedAt = DateTime.UtcNow;

        var adminName = _currentUserService.Username ?? "Administrator";
        var reason = request.OverrideReason.Trim();
        var auditLog = new AuditLog
        {
            EntityName = "ServiceRequest",
            EntityId = sr.Id,
            Action = $"ADMIN OVERRIDE by {adminName}: {actionDesc} on {sr.ReferenceCode} (Previous: {oldStatus} -> New: {sr.Status}). Reason: {reason}",
            PerformedByUserId = _currentUserService.UserId,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        // Notify assigned technician if linked
        long? targetUserId = sr.AssignedStaffMember?.UserId;
        if (!targetUserId.HasValue && sr.AssignedStaffMemberId.HasValue)
        {
            var staffUser = await _dbContext.Users.FirstOrDefaultAsync(u => u.StaffMemberId == sr.AssignedStaffMemberId.Value, cancellationToken);
            targetUserId = staffUser?.Id;
        }

        if (targetUserId.HasValue)
        {
            await _notificationService.CreateNotificationForUserAsync(
                targetUserId.Value,
                "AdminOverrideUpdated",
                "⚠ Admin Workflow Override",
                $"{sr.ReferenceCode} was updated by {adminName}. Action: {actionDesc}. Reason: {reason}",
                "ServiceRequest",
                sr.Id,
                cancellationToken);
        }

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
    }

    public async Task<Result<ServiceRequestDto>> SaveAsCustomerAsync(long id, CancellationToken cancellationToken = default)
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

        // Idempotency: If already linked to a Customer, return existing state
        if (sr.CustomerId.HasValue && sr.Customer != null)
        {
            return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
        }

        // Check if an existing Customer matches the phone to avoid duplicates
        var phoneClean = sr.CustomerPhone?.Trim();
        Customer? matchedCustomer = null;
        if (!string.IsNullOrWhiteSpace(phoneClean))
        {
            matchedCustomer = await _dbContext.Customers
                .Include(c => c.Company)
                .FirstOrDefaultAsync(c => c.Phone == phoneClean && !c.IsArchived, cancellationToken);
        }

        if (matchedCustomer != null)
        {
            sr.CustomerId = matchedCustomer.Id;
            sr.Customer = matchedCustomer;
            sr.UpdatedAt = DateTime.UtcNow;
            await _dbContext.SaveChangesAsync(cancellationToken);
            return Result.Success(MapToDto(sr, matchedCustomer, sr.Equipment, sr.AssignedStaffMember));
        }

        // Create Company if business name exists
        Company? company = null;
        if (!string.IsNullOrWhiteSpace(sr.BusinessName))
        {
            var compName = sr.BusinessName.Trim();
            company = await _dbContext.Companies
                .FirstOrDefaultAsync(c => c.CompanyName.ToLower() == compName.ToLower() && !c.IsArchived, cancellationToken);

            if (company is null)
            {
                company = new Company
                {
                    CompanyName = compName,
                    Address = sr.ServiceAddress ?? "UAE Commercial Location",
                    City = sr.LocationArea ?? "Dubai",
                    ContactPhone = sr.CustomerPhone ?? string.Empty,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                _dbContext.Companies.Add(company);
                await _dbContext.SaveChangesAsync(cancellationToken);
            }
        }

        // Create new Customer
        var contactRaw = (sr.ContactPerson ?? sr.BusinessName ?? "Commercial Client").Trim();
        var parts = contactRaw.Split(' ', 2, StringSplitOptions.RemoveEmptyEntries);
        var firstName = parts.Length > 0 ? parts[0] : "Commercial";
        var lastName = parts.Length > 1 ? parts[1] : "Client";

        var newCustomer = new Customer
        {
            FirstName = firstName,
            LastName = lastName,
            Phone = sr.CustomerPhone ?? "+971000000000",
            Email = $"{firstName.ToLower().Replace(" ", "")}@magnavolt-client.ae",
            CompanyId = company?.Id,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.Customers.Add(newCustomer);
        await _dbContext.SaveChangesAsync(cancellationToken);

        sr.CustomerId = newCustomer.Id;
        sr.Customer = newCustomer;
        sr.UpdatedAt = DateTime.UtcNow;
        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(sr, newCustomer, sr.Equipment, sr.AssignedStaffMember));
    }

    private static string FormatDiagnosisAuditMessage(ServiceRequest sr, string actorName, string? oldFindings, string? newFindings, string? oldScope, string? newScope, decimal? oldHours, decimal? newHours, bool isFirstTime)
    {
        if (isFirstTime)
        {
            return $"Diagnostic findings recorded for {sr.ReferenceCode} by {actorName}.";
        }

        var changes = new List<string>();
        if (oldFindings != newFindings)
        {
            changes.Add($"Diagnostic Findings [OLD: \"{oldFindings}\" | NEW: \"{newFindings}\"]");
        }
        if (oldScope != newScope)
        {
            changes.Add($"Recommended Scope [OLD: \"{oldScope}\" | NEW: \"{newScope}\"]");
        }
        if (oldHours != newHours)
        {
            changes.Add($"Estimated Labor Hours [OLD: {oldHours?.ToString("0.0") ?? "None"} | NEW: {newHours?.ToString("0.0") ?? "None"}]");
        }

        var details = changes.Count > 0 ? string.Join("; ", changes) : "No field changes";
        return $"Diagnosis edited for {sr.ReferenceCode} by {actorName}. Changed: {details}";
    }

    public async Task<Result<IReadOnlyList<ServiceRequestPartDto>>> GetPartsAsync(long id, CancellationToken cancellationToken = default)
    {
        var sr = await _dbContext.ServiceRequests
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.RequiredParts)
                .ThenInclude(p => p.Part)
            .Include(s => s.Quotations)
                .ThenInclude(q => q.Items)
                    .ThenInclude(i => i.Part)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr == null)
        {
            return Result.Failure<IReadOnlyList<ServiceRequestPartDto>>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        // Tenancy Check
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAssigned = sr.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                          || (sr.AssignedStaffMember != null && sr.AssignedStaffMember.UserId == _currentUserService.UserId);
            if (!isAssigned)
            {
                return Result.Failure<IReadOnlyList<ServiceRequestPartDto>>(new Error("Auth.Forbidden", "You are not authorized to view parts for this service request."));
            }
        }

        var partDtos = AggregateParts(sr);
        return Result.Success<IReadOnlyList<ServiceRequestPartDto>>(partDtos);
    }

    public async Task<Result<ServiceRequestPartDto>> AddPartAsync(long id, AddServiceRequestPartDto request, CancellationToken cancellationToken = default)
    {
        if (request.Quantity <= 0)
        {
            return Result.Failure<ServiceRequestPartDto>(new Error("ServiceRequestPart.InvalidQuantity", "Quantity must be at least 1."));
        }

        var sr = await _dbContext.ServiceRequests
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.RequiredParts)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr == null)
        {
            return Result.Failure<ServiceRequestPartDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        // Tenancy Check
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAssigned = sr.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                          || (sr.AssignedStaffMember != null && sr.AssignedStaffMember.UserId == _currentUserService.UserId);
            if (!isAssigned)
            {
                return Result.Failure<ServiceRequestPartDto>(new Error("Auth.Forbidden", "You are not authorized to add spare parts to this service request."));
            }
        }

        if (sr.Status == ServiceRequestStatus.Completed)
        {
            return Result.Failure<ServiceRequestPartDto>(new Error("ServiceRequest.AlreadyCompleted", "Cannot add spare parts to a completed service request."));
        }

        var actorName = _currentUserService.Username ?? (sr.AssignedStaffMember?.StaffName ?? "Technician");
        var isExternal = string.Equals(request.PartSource, "External", StringComparison.OrdinalIgnoreCase) 
                      || !request.PartId.HasValue 
                      || request.PartId.Value <= 0;

        ServiceRequestPart srp;

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            if (isExternal)
            {
                var partName = (request.PartName ?? string.Empty).Trim();
                if (string.IsNullOrWhiteSpace(partName))
                {
                    return Result.Failure<ServiceRequestPartDto>(new Error("ServiceRequestPart.PartNameRequired", "Part name is required for external/custom spare parts."));
                }

                var unitPrice = request.UnitPrice ?? request.UnitPriceOverride ?? 0.00m;
                if (unitPrice < 0)
                {
                    return Result.Failure<ServiceRequestPartDto>(new Error("ServiceRequestPart.InvalidPrice", "Unit price must be non-negative."));
                }

                var partNumber = !string.IsNullOrWhiteSpace(request.PartNumber) ? request.PartNumber.Trim() : "CUSTOM";

                // If technician explicitly requested to save to Master Catalog
                long? savedCatalogPartId = null;
                if (request.SaveToMasterCatalog)
                {
                    var existingCatalogPart = await _dbContext.Parts.FirstOrDefaultAsync(p => p.PartName == partName || (partNumber != "CUSTOM" && p.PartNumber == partNumber), cancellationToken);
                    if (existingCatalogPart != null)
                    {
                        savedCatalogPartId = existingCatalogPart.Id;
                    }
                    else
                    {
                        var newCatalogPart = new Part
                        {
                            PartName = partName,
                            PartNumber = partNumber != "CUSTOM" ? partNumber : $"SP-EXT-{DateTime.UtcNow.Ticks % 100000:D5}",
                            Description = request.Description?.Trim(),
                            DefaultSellingPrice = unitPrice,
                            Category = "Custom / Field Procured",
                            StockQuantity = 0,
                            MinimumStockQuantity = 0,
                            IsActive = true,
                            CreatedAt = DateTime.UtcNow,
                            UpdatedAt = DateTime.UtcNow
                        };
                        _dbContext.Parts.Add(newCatalogPart);
                        await _dbContext.SaveChangesAsync(cancellationToken);
                        savedCatalogPartId = newCatalogPart.Id;
                        partNumber = newCatalogPart.PartNumber;
                    }
                }

                srp = new ServiceRequestPart
                {
                    ServiceRequestId = sr.Id,
                    PartId = savedCatalogPartId,
                    PartSource = savedCatalogPartId.HasValue ? "Catalog" : "External",
                    PartNumber = partNumber,
                    PartName = partName,
                    Description = request.Description?.Trim(),
                    Supplier = request.Supplier?.Trim(),
                    Quantity = request.Quantity,
                    UnitPrice = unitPrice,
                    TotalPrice = request.Quantity * unitPrice,
                    Notes = request.Notes?.Trim(),
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                _dbContext.ServiceRequestParts.Add(srp);

                var auditLog = new AuditLog
                {
                    EntityName = "ServiceRequest",
                    EntityId = sr.Id,
                    Action = $"{actorName} added external spare part: {partName}, Qty: {request.Quantity}, Unit Price: {unitPrice:N2} AED.",
                    PerformedByUserId = _currentUserService.UserId,
                    CreatedAt = DateTime.UtcNow
                };
                _dbContext.AuditLogs.Add(auditLog);
            }
            else
            {
                var catalogPartId = request.PartId!.Value;
                var part = await _dbContext.Parts.AsNoTracking().FirstOrDefaultAsync(p => p.Id == catalogPartId && p.IsActive, cancellationToken);
                if (part == null)
                {
                    return Result.Failure<ServiceRequestPartDto>(new Error("Part.NotFound", "The selected spare part does not exist or is inactive."));
                }

                // Database-Authoritative Atomic Conditional Stock Deduction
                var rowsAffected = await _dbContext.Database.ExecuteSqlRawAsync(
                    "UPDATE `parts` SET `stock_quantity` = `stock_quantity` - {0}, `updated_at` = UTC_TIMESTAMP() WHERE `id` = {1} AND `stock_quantity` >= {0} AND `is_active` = 1",
                    new object[] { request.Quantity, part.Id },
                    cancellationToken);

                if (rowsAffected == 0)
                {
                    return Result.Failure<ServiceRequestPartDto>(new Error("Part.InsufficientStock", $"Insufficient stock for {part.PartName}. Available inventory was allocated or is insufficient."));
                }

                var updatedPart = await _dbContext.Parts.FirstOrDefaultAsync(p => p.Id == part.Id, cancellationToken);
                if (updatedPart != null)
                {
                    await _dbContext.Entry(updatedPart).ReloadAsync(cancellationToken);
                    updatedPart.StockStatus = updatedPart.StockQuantity > 0 ? PartStockStatus.InStock : PartStockStatus.OutOfStock;
                }
                var newStock = updatedPart?.StockQuantity ?? 0;
                var oldStock = newStock + request.Quantity;

                var unitPrice = request.UnitPriceOverride.HasValue && request.UnitPriceOverride.Value >= 0 
                    ? request.UnitPriceOverride.Value 
                    : (request.UnitPrice.HasValue && request.UnitPrice.Value >= 0 ? request.UnitPrice.Value : part.DefaultSellingPrice);

                var existingPart = sr.RequiredParts.FirstOrDefault(p => p.PartId == catalogPartId);

                if (existingPart != null)
                {
                    var newTotalQty = existingPart.Quantity + request.Quantity;
                    existingPart.Quantity = newTotalQty;
                    existingPart.UnitPrice = unitPrice;
                    existingPart.TotalPrice = existingPart.Quantity * existingPart.UnitPrice;
                    if (!string.IsNullOrWhiteSpace(request.Notes)) existingPart.Notes = request.Notes.Trim();
                    existingPart.UpdatedAt = DateTime.UtcNow;
                    srp = existingPart;
                }
                else
                {
                    srp = new ServiceRequestPart
                    {
                        ServiceRequestId = sr.Id,
                        PartId = part.Id,
                        PartSource = "Catalog",
                        PartNumber = part.PartNumber,
                        PartName = part.PartName,
                        Description = part.Description,
                        Quantity = request.Quantity,
                        UnitPrice = unitPrice,
                        TotalPrice = request.Quantity * unitPrice,
                        Notes = request.Notes?.Trim(),
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };
                    _dbContext.ServiceRequestParts.Add(srp);
                }

                // Append-only stock movement ledger
                var movement = new StockMovement
                {
                    PartId = part.Id,
                    MovementType = "JobConsumption",
                    QuantityBefore = oldStock,
                    QuantityDelta = -request.Quantity,
                    QuantityAfter = newStock,
                    ReferenceType = "ServiceRequest",
                    ReferenceId = sr.Id,
                    ReferenceCode = sr.ReferenceCode,
                    Reason = $"Installed on {sr.ReferenceCode} by {actorName}",
                    Notes = request.Notes?.Trim(),
                    PerformedByUserId = _currentUserService.UserId,
                    PerformedByUserName = actorName,
                    CreatedAt = DateTime.UtcNow
                };
                _dbContext.StockMovements.Add(movement);

                var auditLog = new AuditLog
                {
                    EntityName = "ServiceRequest",
                    EntityId = sr.Id,
                    Action = $"{actorName} added spare part: {part.PartName}, Qty: {request.Quantity}, Unit Price: {unitPrice:N2} AED.",
                    PerformedByUserId = _currentUserService.UserId,
                    CreatedAt = DateTime.UtcNow
                };
                _dbContext.AuditLogs.Add(auditLog);
            }

            sr.UpdatedAt = DateTime.UtcNow;
            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            // Notify Admins if technician added parts
            if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
            {
                try
                {
                    await _notificationService.CreateNotificationForAdminsAsync(
                        "SparePartAdded",
                        "Spare Part Added to Service Request",
                        $"Technician {actorName} added {request.Quantity}x {srp.PartName} to {sr.ReferenceCode}.",
                        "ServiceRequest",
                        sr.Id,
                        cancellationToken);
                }
                catch
                {
                    // Non-blocking notification
                }
            }

            return Result.Success(new ServiceRequestPartDto(
                srp.Id,
                srp.ServiceRequestId,
                srp.PartId,
                srp.PartSource,
                srp.PartNumber,
                srp.PartName,
                srp.Quantity,
                srp.UnitPrice,
                srp.TotalPrice,
                srp.Notes,
                srp.Description,
                srp.Supplier
            ));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<ServiceRequestPartDto>(new Error("ServiceRequestPart.AddFailed", $"Failed to add part to service request: {ex.Message}"));
        }
    }

    public async Task<Result<ServiceRequestPartDto>> UpdatePartAsync(long id, long partItemId, UpdateServiceRequestPartDto request, CancellationToken cancellationToken = default)
    {
        if (request.Quantity <= 0)
        {
            return Result.Failure<ServiceRequestPartDto>(new Error("ServiceRequestPart.InvalidQuantity", "Quantity must be at least 1."));
        }

        var sr = await _dbContext.ServiceRequests
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.RequiredParts)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr == null)
        {
            return Result.Failure<ServiceRequestPartDto>(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        if (sr.Status == ServiceRequestStatus.Completed)
        {
            return Result.Failure<ServiceRequestPartDto>(new Error("ServiceRequest.AlreadyCompleted", "Cannot modify spare parts on a completed service request."));
        }

        // Tenancy Check
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAssigned = sr.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                          || (sr.AssignedStaffMember != null && sr.AssignedStaffMember.UserId == _currentUserService.UserId);
            if (!isAssigned)
            {
                return Result.Failure<ServiceRequestPartDto>(new Error("Auth.Forbidden", "You are not authorized to modify spare parts on this service request."));
            }
        }

        var srp = await _dbContext.ServiceRequestParts.Include(p => p.Part).FirstOrDefaultAsync(p => p.Id == partItemId && p.ServiceRequestId == id, cancellationToken);
        if (srp == null)
        {
            return Result.Failure<ServiceRequestPartDto>(new Error("ServiceRequestPart.NotFound", "The requested service request part item was not found."));
        }

        var oldQty = srp.Quantity;
        var newQty = request.Quantity;
        var delta = newQty - oldQty;
        var actorName = _currentUserService.Username ?? "Technician";

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            if (srp.Part != null && delta != 0)
            {
                var part = srp.Part;
                if (delta > 0)
                {
                    // Increasing quantity: atomic conditional deduction
                    var rowsAffected = await _dbContext.Database.ExecuteSqlRawAsync(
                        "UPDATE `parts` SET `stock_quantity` = `stock_quantity` - {0}, `updated_at` = UTC_TIMESTAMP() WHERE `id` = {1} AND `stock_quantity` >= {0} AND `is_active` = 1",
                        new object[] { delta, part.Id },
                        cancellationToken);

                    if (rowsAffected == 0)
                    {
                        return Result.Failure<ServiceRequestPartDto>(new Error("Part.InsufficientStock", $"Insufficient additional stock for {srp.PartName}. Available inventory was allocated or is insufficient."));
                    }

                    await _dbContext.Entry(part).ReloadAsync(cancellationToken);
                    part.StockStatus = part.StockQuantity > 0 ? PartStockStatus.InStock : PartStockStatus.OutOfStock;
                    var newStock = part.StockQuantity;
                    var oldStock = newStock + delta;

                    _dbContext.StockMovements.Add(new StockMovement
                    {
                        PartId = part.Id,
                        MovementType = "JobConsumption",
                        QuantityBefore = oldStock,
                        QuantityDelta = -delta,
                        QuantityAfter = newStock,
                        ReferenceType = "ServiceRequest",
                        ReferenceId = sr.Id,
                        ReferenceCode = sr.ReferenceCode,
                        Reason = $"Increased part quantity on {sr.ReferenceCode} from {oldQty} to {newQty}",
                        Notes = request.Notes?.Trim(),
                        PerformedByUserId = _currentUserService.UserId,
                        PerformedByUserName = actorName,
                        CreatedAt = DateTime.UtcNow
                    });
                }
                else
                {
                    // Decreasing quantity: atomic restoration to stock
                    var returnQty = Math.Abs(delta);
                    await _dbContext.Database.ExecuteSqlRawAsync(
                        "UPDATE `parts` SET `stock_quantity` = `stock_quantity` + {0}, `updated_at` = UTC_TIMESTAMP() WHERE `id` = {1}",
                        new object[] { returnQty, part.Id },
                        cancellationToken);

                    await _dbContext.Entry(part).ReloadAsync(cancellationToken);
                    part.StockStatus = part.StockQuantity > 0 ? PartStockStatus.InStock : PartStockStatus.OutOfStock;
                    var newStock = part.StockQuantity;
                    var oldStock = newStock - returnQty;

                    _dbContext.StockMovements.Add(new StockMovement
                    {
                        PartId = part.Id,
                        MovementType = "JobPartAdjustment",
                        QuantityBefore = oldStock,
                        QuantityDelta = returnQty,
                        QuantityAfter = newStock,
                        ReferenceType = "ServiceRequest",
                        ReferenceId = sr.Id,
                        ReferenceCode = sr.ReferenceCode,
                        Reason = $"Decreased part quantity on {sr.ReferenceCode} from {oldQty} to {newQty}",
                        Notes = request.Notes?.Trim(),
                        PerformedByUserId = _currentUserService.UserId,
                        PerformedByUserName = actorName,
                        CreatedAt = DateTime.UtcNow
                    });
                }
            }

            srp.Quantity = request.Quantity;
            if (request.UnitPriceOverride.HasValue && request.UnitPriceOverride.Value >= 0)
            {
                srp.UnitPrice = request.UnitPriceOverride.Value;
            }
            srp.TotalPrice = srp.Quantity * srp.UnitPrice;
            if (request.Notes != null) srp.Notes = request.Notes.Trim();
            srp.UpdatedAt = DateTime.UtcNow;
            sr.UpdatedAt = DateTime.UtcNow;

            var auditLogUpdate = new AuditLog
            {
                EntityName = "ServiceRequest",
                EntityId = sr.Id,
                Action = $"Spare part '{srp.PartName}' quantity updated from {oldQty} to {srp.Quantity} on {sr.ReferenceCode} by {actorName}.",
                PerformedByUserId = _currentUserService.UserId,
                CreatedAt = DateTime.UtcNow
            };
            _dbContext.AuditLogs.Add(auditLogUpdate);

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return Result.Success(new ServiceRequestPartDto(
                srp.Id,
                srp.ServiceRequestId,
                srp.PartId,
                srp.PartSource,
                srp.PartNumber,
                srp.PartName,
                srp.Quantity,
                srp.UnitPrice,
                srp.TotalPrice,
                srp.Notes,
                srp.Description,
                srp.Supplier
            ));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<ServiceRequestPartDto>(new Error("ServiceRequestPart.UpdateFailed", $"Failed to update spare part: {ex.Message}"));
        }
    }

    public async Task<Result> RemovePartAsync(long id, long partItemId, CancellationToken cancellationToken = default)
    {
        var sr = await _dbContext.ServiceRequests
            .Include(s => s.AssignedStaffMember)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr == null)
        {
            return Result.Failure(new Error("ServiceRequest.NotFound", $"Service Request with ID {id} was not found."));
        }

        if (sr.Status == ServiceRequestStatus.Completed)
        {
            return Result.Failure(new Error("ServiceRequest.AlreadyCompleted", "Cannot remove spare parts from a completed service request."));
        }

        // Tenancy Check
        if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician)
        {
            var isAssigned = sr.AssignedStaffMemberId == _currentUserService.StaffMemberId 
                          || (sr.AssignedStaffMember != null && sr.AssignedStaffMember.UserId == _currentUserService.UserId);
            if (!isAssigned)
            {
                return Result.Failure(new Error("Auth.Forbidden", "You are not authorized to remove spare parts from this service request."));
            }
        }

        var srp = await _dbContext.ServiceRequestParts.Include(p => p.Part).FirstOrDefaultAsync(p => p.Id == partItemId && p.ServiceRequestId == id, cancellationToken);
        if (srp == null)
        {
            return Result.Failure(new Error("ServiceRequestPart.NotFound", "The requested service request part item was not found."));
        }

        var actorName = _currentUserService.Username ?? "Technician";

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            if (srp.Part != null && srp.Quantity > 0)
            {
                var part = srp.Part;
                await _dbContext.Database.ExecuteSqlRawAsync(
                    "UPDATE `parts` SET `stock_quantity` = `stock_quantity` + {0}, `updated_at` = UTC_TIMESTAMP() WHERE `id` = {1}",
                    new object[] { srp.Quantity, part.Id },
                    cancellationToken);

                await _dbContext.Entry(part).ReloadAsync(cancellationToken);
                part.StockStatus = part.StockQuantity > 0 ? PartStockStatus.InStock : PartStockStatus.OutOfStock;
                var newStock = part.StockQuantity;
                var oldStock = newStock - srp.Quantity;

                _dbContext.StockMovements.Add(new StockMovement
                {
                    PartId = part.Id,
                    MovementType = "JobPartRemoved",
                    QuantityBefore = oldStock,
                    QuantityDelta = srp.Quantity,
                    QuantityAfter = newStock,
                    ReferenceType = "ServiceRequest",
                    ReferenceId = sr.Id,
                    ReferenceCode = sr.ReferenceCode,
                    Reason = $"Removed spare part {srp.PartName} (Qty: {srp.Quantity}) from {sr.ReferenceCode}",
                    PerformedByUserId = _currentUserService.UserId,
                    PerformedByUserName = actorName,
                    CreatedAt = DateTime.UtcNow
                });
            }

            _dbContext.ServiceRequestParts.Remove(srp);
            sr.UpdatedAt = DateTime.UtcNow;

            var auditLog = new AuditLog
            {
                EntityName = "ServiceRequest",
                EntityId = sr.Id,
                Action = $"Spare part '{srp.PartName}' (Qty: {srp.Quantity}) removed from {sr.ReferenceCode} by {actorName}.",
                PerformedByUserId = _currentUserService.UserId,
                CreatedAt = DateTime.UtcNow
            };
            _dbContext.AuditLogs.Add(auditLog);

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return Result.Success();
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure(new Error("ServiceRequestPart.RemoveFailed", $"Failed to remove spare part: {ex.Message}"));
        }
    }

    public async Task<Result<ServiceRequestDto>> UpdateAsync(long id, UpdateServiceRequestDto request, CancellationToken cancellationToken = default)
    {
        var sr = await _dbContext.ServiceRequests
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .Include(s => s.RequiredParts)
                .ThenInclude(p => p.Part)
            .Include(s => s.Quotations)
                .ThenInclude(q => q.Items)
                    .ThenInclude(i => i.Part)
            .Include(s => s.Invoices)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service request with ID {id} was not found."));
        }

        var isAdmin = _currentUserService.IsAuthenticated && _currentUserService.IsAdmin;
        if (!isAdmin)
        {
            return Result.Failure<ServiceRequestDto>(new Error("Auth.Forbidden", "Only administrators can edit core service request details."));
        }

        // LOCKING RULE 1: Cannot edit if any quotation has been created
        var hasQuotation = await _dbContext.Quotations
            .AnyAsync(q => q.ServiceRequestId == id, cancellationToken);
        if (hasQuotation)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.LockedForEditing", "Service details cannot be modified because a commercial quotation has already been created for this ticket."));
        }

        // LOCKING RULE 2: Cannot edit if any invoice has been created
        var hasInvoice = await _dbContext.Invoices
            .AnyAsync(i => i.ServiceRequestId == id, cancellationToken);
        if (hasInvoice)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.LockedForEditing", "Service details cannot be modified because a final tax invoice has already been generated for this ticket."));
        }

        // Apply edits
        sr.BusinessName = !string.IsNullOrWhiteSpace(request.BusinessName) ? request.BusinessName.Trim() : null;
        sr.ContactPerson = !string.IsNullOrWhiteSpace(request.ContactPerson) ? request.ContactPerson.Trim() : null;
        sr.CustomerPhone = !string.IsNullOrWhiteSpace(request.CustomerPhone) ? request.CustomerPhone.Trim() : null;
        sr.WhatsAppNumber = !string.IsNullOrWhiteSpace(request.WhatsAppNumber) ? request.WhatsAppNumber.Trim() : null;

        sr.LocationName = !string.IsNullOrWhiteSpace(request.LocationName) ? request.LocationName.Trim() : null;
        sr.LocationArea = !string.IsNullOrWhiteSpace(request.LocationArea) ? request.LocationArea.Trim() : sr.LocationArea;
        sr.ServiceAddress = !string.IsNullOrWhiteSpace(request.ServiceAddress) ? request.ServiceAddress.Trim() : sr.ServiceAddress;
        sr.LandmarkNotes = !string.IsNullOrWhiteSpace(request.LandmarkNotes) ? request.LandmarkNotes.Trim() : null;
        sr.MapUrl = !string.IsNullOrWhiteSpace(request.MapUrl) ? request.MapUrl.Trim() : null;

        if (!string.IsNullOrWhiteSpace(request.ProblemDescription))
        {
            sr.ProblemDescription = request.ProblemDescription.Trim();
        }

        if (request.Priority.HasValue)
        {
            sr.Priority = request.Priority.Value;
        }

        if (request.ServiceType.HasValue)
        {
            sr.ServiceType = request.ServiceType.Value;
        }

        if (request.PreferredVisitDate.HasValue)
        {
            sr.PreferredVisitDate = request.PreferredVisitDate;
        }

        sr.EquipmentType = !string.IsNullOrWhiteSpace(request.EquipmentType) ? request.EquipmentType.Trim() : null;
        sr.EquipmentModel = !string.IsNullOrWhiteSpace(request.EquipmentModel) ? request.EquipmentModel.Trim() : null;
        sr.AdditionalNotes = !string.IsNullOrWhiteSpace(request.AdditionalNotes) ? request.AdditionalNotes.Trim() : null;

        sr.UpdatedAt = DateTime.UtcNow;

        var actorName = _currentUserService.Username ?? "Admin";
        var auditLog = new AuditLog
        {
            EntityName = "ServiceRequest",
            EntityId = sr.Id,
            Action = $"Service Card {sr.ReferenceCode} core details updated by Admin {actorName}.",
            PerformedByUserId = _currentUserService.UserId,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
    }

    public async Task<Result> DeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        var sr = await _dbContext.ServiceRequests
            .Include(s => s.RequiredParts)
            .Include(s => s.Attachments)
            .Include(s => s.ServiceHistories)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure(new Error("ServiceRequest.NotFound", $"Service request with ID {id} was not found."));
        }

        var isAdmin = _currentUserService.IsAuthenticated && _currentUserService.IsAdmin;
        if (!isAdmin)
        {
            return Result.Failure(new Error("Auth.Forbidden", "Only administrators can delete service requests."));
        }

        // LOCKING RULE 1: Cannot delete if any quotation exists
        var hasQuotation = await _dbContext.Quotations
            .AnyAsync(q => q.ServiceRequestId == id, cancellationToken);
        if (hasQuotation)
        {
            return Result.Failure(new Error("ServiceRequest.CannotDeleteWithQuotation", "Service Card cannot be deleted because a commercial quotation exists for this ticket."));
        }

        // LOCKING RULE 2: Cannot delete if any invoice exists
        var hasInvoice = await _dbContext.Invoices
            .AnyAsync(i => i.ServiceRequestId == id, cancellationToken);
        if (hasInvoice)
        {
            return Result.Failure(new Error("ServiceRequest.CannotDeleteWithInvoice", "Service Card cannot be deleted because a final tax invoice has already been generated."));
        }

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var referenceCode = sr.ReferenceCode;
            var customerName = sr.ContactPerson ?? sr.BusinessName ?? "Customer";

            // 1. Remove draft parts associated with this service request
            if (sr.RequiredParts.Any())
            {
                _dbContext.ServiceRequestParts.RemoveRange(sr.RequiredParts);
            }

            // 2. Remove physical attachment files and records
            if (sr.Attachments.Any())
            {
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "Uploads", "ServiceRequests");
                foreach (var att in sr.Attachments)
                {
                    if (!string.IsNullOrWhiteSpace(att.StorageKey))
                    {
                        var filePath = Path.Combine(uploadsFolder, att.StorageKey);
                        if (File.Exists(filePath))
                        {
                            try { File.Delete(filePath); } catch { /* best effort */ }
                        }
                    }
                }
                _dbContext.ServiceRequestAttachments.RemoveRange(sr.Attachments);
            }

            // 3. Remove draft service histories if any
            if (sr.ServiceHistories.Any())
            {
                _dbContext.EquipmentServiceHistories.RemoveRange(sr.ServiceHistories);
            }

            // 4. Remove the Service Request
            _dbContext.ServiceRequests.Remove(sr);

            // 5. Create immutable audit log entry
            var actorName = _currentUserService.Username ?? "Admin";
            var auditLog = new AuditLog
            {
                EntityName = "ServiceRequest",
                EntityId = id,
                Action = $"Service Card {referenceCode} ({customerName}) was permanently deleted by Admin {actorName}.",
                PerformedByUserId = _currentUserService.UserId,
                CreatedAt = DateTime.UtcNow
            };
            _dbContext.AuditLogs.Add(auditLog);

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return Result.Success();
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure(new Error("ServiceRequest.DeleteFailed", $"Failed to delete service request: {ex.Message}"));
        }
    }

    public async Task<Result<ServiceRequestDto>> UpdateLocationAsync(long id, UpdateServiceRequestLocationDto request, CancellationToken cancellationToken = default)
    {
        var sr = await _dbContext.ServiceRequests
            .Include(s => s.Customer)
                .ThenInclude(c => c.Company)
            .Include(s => s.Equipment)
            .Include(s => s.AssignedStaffMember)
            .Include(s => s.Attachments)
            .Include(s => s.RequiredParts)
                .ThenInclude(p => p.Part)
            .Include(s => s.Quotations)
                .ThenInclude(q => q.Items)
                    .ThenInclude(i => i.Part)
            .Include(s => s.Invoices)
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

        if (sr is null)
        {
            return Result.Failure<ServiceRequestDto>(new Error("ServiceRequest.NotFound", $"Service request with ID {id} was not found."));
        }

        sr.LocationName = !string.IsNullOrWhiteSpace(request.LocationName) ? request.LocationName.Trim() : null;
        sr.LocationArea = !string.IsNullOrWhiteSpace(request.LocationArea) ? request.LocationArea.Trim() : sr.LocationArea;
        sr.ServiceAddress = !string.IsNullOrWhiteSpace(request.ServiceAddress) ? request.ServiceAddress.Trim() : sr.ServiceAddress;
        sr.LandmarkNotes = !string.IsNullOrWhiteSpace(request.LandmarkNotes) ? request.LandmarkNotes.Trim() : null;
        sr.MapUrl = !string.IsNullOrWhiteSpace(request.MapUrl) ? request.MapUrl.Trim() : null;
        if (request.Latitude.HasValue) sr.Latitude = request.Latitude.Value;
        if (request.Longitude.HasValue) sr.Longitude = request.Longitude.Value;
        sr.UpdatedAt = DateTime.UtcNow;

        var actorName = _currentUserService.Username ?? "Admin";
        var auditLog = new AuditLog
        {
            EntityName = "ServiceRequest",
            EntityId = sr.Id,
            Action = $"Service Request {sr.ReferenceCode} location & map navigation details updated by {actorName}.",
            PerformedByUserId = _currentUserService.UserId,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(sr, sr.Customer, sr.Equipment, sr.AssignedStaffMember));
    }

    private static IReadOnlyList<ServiceRequestPartDto> AggregateParts(ServiceRequest sr)
    {
        var directParts = sr.RequiredParts?.Select(p => new ServiceRequestPartDto(
            p.Id,
            p.ServiceRequestId,
            p.PartId,
            p.PartSource,
            p.PartNumber,
            p.PartName,
            p.Quantity,
            p.UnitPrice,
            p.TotalPrice,
            p.Notes,
            p.Description,
            p.Supplier,
            Status: sr.Status == ServiceRequestStatus.Completed ? "USED" : "USED",
            QuotationId: null,
            QuotationNumber: null
        )).ToList() ?? new List<ServiceRequestPartDto>();

        var primaryQuote = sr.Quotations?.OrderByDescending(q => q.CreatedAt).FirstOrDefault(q => q.Status != QuotationStatus.Rejected);
        var primaryInvoice = sr.Invoices?.OrderByDescending(i => i.CreatedAt).FirstOrDefault();

        var aggregatedParts = new List<ServiceRequestPartDto>(directParts);

        if (primaryQuote != null && primaryQuote.Items != null && primaryQuote.Items.Count > 0)
        {
            var quoteStatus = primaryQuote.Status switch
            {
                QuotationStatus.Approved or QuotationStatus.Invoiced => "APPROVED",
                _ => "QUOTED"
            };

            if (sr.Status == ServiceRequestStatus.Completed || primaryInvoice != null)
            {
                quoteStatus = "USED";
            }

            foreach (var qItem in primaryQuote.Items)
            {
                var isLabor = qItem.PartId == null && (
                    string.Equals(qItem.Unit, "SRV", StringComparison.OrdinalIgnoreCase) ||
                    string.Equals(qItem.Unit, "SVC", StringComparison.OrdinalIgnoreCase) ||
                    string.Equals(qItem.Unit, "LABOR", StringComparison.OrdinalIgnoreCase) ||
                    string.Equals(qItem.ItemName, "Labor Charge", StringComparison.OrdinalIgnoreCase) ||
                    string.Equals(qItem.ItemName, "Labor / Service", StringComparison.OrdinalIgnoreCase) ||
                    (!string.IsNullOrWhiteSpace(sr.RecommendedScope) && string.Equals(qItem.ItemDescription?.Trim(), sr.RecommendedScope.Trim(), StringComparison.OrdinalIgnoreCase)) ||
                    qItem.ItemDescription.Contains("Labor", StringComparison.OrdinalIgnoreCase) ||
                    qItem.ItemDescription.Contains("Service", StringComparison.OrdinalIgnoreCase) ||
                    qItem.ItemDescription.Contains("Repair", StringComparison.OrdinalIgnoreCase) ||
                    qItem.ItemDescription.Contains("Overhaul", StringComparison.OrdinalIgnoreCase) ||
                    qItem.ItemDescription.Contains("Diagnostic", StringComparison.OrdinalIgnoreCase) ||
                    qItem.ItemDescription.Contains("Calibration", StringComparison.OrdinalIgnoreCase) ||
                    qItem.ItemDescription.Contains("Inspection", StringComparison.OrdinalIgnoreCase) ||
                    qItem.ItemDescription.Contains("Replacement &", StringComparison.OrdinalIgnoreCase) ||
                    qItem.ItemDescription.Contains("Installation", StringComparison.OrdinalIgnoreCase) ||
                    qItem.ItemDescription.Contains("Scope", StringComparison.OrdinalIgnoreCase) ||
                    qItem.ItemDescription.Contains("Work", StringComparison.OrdinalIgnoreCase)
                );

                if (!isLabor)
                {
                    // Check if already in directParts to avoid duplicate display
                    var matchingDirect = aggregatedParts.FirstOrDefault(dp =>
                        (qItem.PartId.HasValue && dp.PartId == qItem.PartId) ||
                        (!string.IsNullOrWhiteSpace(dp.PartNumber) && !string.IsNullOrWhiteSpace(qItem.Part?.PartNumber) && dp.PartNumber == qItem.Part.PartNumber) ||
                        (!string.IsNullOrWhiteSpace(dp.PartName) && dp.PartName.Equals(qItem.ItemName ?? qItem.ItemDescription, StringComparison.OrdinalIgnoreCase))
                    );

                    if (matchingDirect != null)
                    {
                        var idx = aggregatedParts.IndexOf(matchingDirect);
                        aggregatedParts[idx] = matchingDirect with
                        {
                            Status = quoteStatus,
                            QuotationId = primaryQuote.Id,
                            QuotationNumber = primaryQuote.QuotationNumber
                        };
                    }
                    else
                    {
                        var partNum = qItem.Part?.PartNumber ?? qItem.Model ?? (qItem.PartId.HasValue ? $"PART-{qItem.PartId}" : "CUSTOM");
                        var partName = !string.IsNullOrWhiteSpace(qItem.ItemName) && !string.Equals(qItem.ItemName, "Labor Charge", StringComparison.OrdinalIgnoreCase)
                            ? qItem.ItemName
                            : (!string.IsNullOrWhiteSpace(qItem.Part?.PartName) ? qItem.Part.PartName : (qItem.ItemDescription ?? "Spare Part"));

                        aggregatedParts.Add(new ServiceRequestPartDto(
                            Id: qItem.Id,
                            ServiceRequestId: sr.Id,
                            PartId: qItem.PartId,
                            PartSource: qItem.PartId.HasValue ? "Catalog" : "External",
                            PartNumber: partNum,
                            PartName: partName,
                            Quantity: qItem.Quantity,
                            UnitPriceAed: qItem.UnitPrice > 0 ? qItem.UnitPrice : qItem.TotalPrice,
                            TotalPriceAed: qItem.TotalPrice,
                            Notes: null,
                            Description: qItem.ItemDescription,
                            Supplier: qItem.Brand,
                            Status: quoteStatus,
                            QuotationId: primaryQuote.Id,
                            QuotationNumber: primaryQuote.QuotationNumber
                        ));
                    }
                }
            }
        }

        return aggregatedParts;
    }

    private static ServiceRequestDto MapToDto(ServiceRequest sr, Customer? customer, Equipment? equipment, StaffMember? assignedStaff)
    {
        var businessName = !string.IsNullOrWhiteSpace(sr.BusinessName) 
            ? sr.BusinessName 
            : (customer?.Company?.CompanyName ?? $"{customer?.FirstName} {customer?.LastName}".Trim());

        var contactPerson = !string.IsNullOrWhiteSpace(sr.ContactPerson) 
            ? sr.ContactPerson 
            : (customer != null ? $"{customer.FirstName} {customer.LastName}".Trim() : businessName);

        var customerPhone = !string.IsNullOrWhiteSpace(sr.CustomerPhone) 
            ? sr.CustomerPhone 
            : customer?.Phone;

        var whatsAppNumber = !string.IsNullOrWhiteSpace(sr.WhatsAppNumber) 
            ? sr.WhatsAppNumber 
            : customerPhone;

        var locationArea = !string.IsNullOrWhiteSpace(sr.LocationArea) 
            ? sr.LocationArea 
            : customer?.Company?.City;

        var serviceAddress = !string.IsNullOrWhiteSpace(sr.ServiceAddress) 
            ? sr.ServiceAddress 
            : customer?.Company?.Address;

        var serviceLocation = !string.IsNullOrWhiteSpace(serviceAddress) && !string.IsNullOrWhiteSpace(locationArea)
            ? $"{serviceAddress}, {locationArea}"
            : (serviceAddress ?? locationArea ?? "Dubai, UAE");

        var equipmentSummary = equipment != null 
            ? $"{equipment.Brand} {equipment.Model} ({equipment.SerialNumber})".Trim() 
            : (!string.IsNullOrWhiteSpace(sr.EquipmentType) ? $"{sr.EquipmentType} {sr.EquipmentModel}".Trim() : null);

        var attachments = sr.Attachments?.Select(a => new ServiceRequestAttachmentDto(
            a.Id,
            a.OriginalFileName,
            a.ContentType,
            a.FileSize,
            a.CreatedAt
        )).ToList();

        var requiredParts = AggregateParts(sr);
        var partsSubtotal = requiredParts.Sum(p => p.TotalPriceAed);
        var primaryQuote = sr.Quotations?.OrderByDescending(q => q.CreatedAt).FirstOrDefault(q => q.Status != QuotationStatus.Rejected)
                           ?? sr.Quotations?.OrderByDescending(q => q.CreatedAt).FirstOrDefault();
        var primaryInvoice = sr.Invoices?.OrderByDescending(i => i.CreatedAt).FirstOrDefault();

        return new ServiceRequestDto(
            sr.Id,
            sr.ReferenceCode,
            sr.CustomerId,
            contactPerson,
            businessName,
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
            attachments,
            sr.ServiceType,
            customerPhone,
            customer?.Email,
            businessName,
            contactPerson,
            whatsAppNumber,
            locationArea,
            serviceAddress,
            sr.LandmarkNotes,
            sr.EquipmentType,
            sr.EquipmentModel,
            sr.AdditionalNotes,
            requiredParts,
            partsSubtotal,
            sr.LocationName,
            sr.MapUrl,
            sr.Latitude,
            sr.Longitude,
            sr.CreationSource,
            sr.CreatedByUserId,
            sr.CreatedByUser?.Username,
            primaryQuote?.Id,
            primaryQuote?.QuotationNumber,
            primaryQuote?.Status.ToString(),
            primaryQuote?.GrandTotal,
            primaryQuote != null,
            primaryInvoice?.Id,
            primaryInvoice?.InvoiceNumber,
            primaryInvoice?.Status.ToString(),
            primaryInvoice?.GrandTotal,
            primaryInvoice?.AmountPaid,
            primaryInvoice?.BalanceDue,
            primaryInvoice != null
        );
    }
}
