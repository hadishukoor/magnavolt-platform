using Magnavolt.Core.Enums;

namespace Magnavolt.Application.ServiceRequests;

public record ServiceRequestDto(
    long Id,
    string ReferenceCode,
    long CustomerId,
    string CustomerName,
    string? CompanyName,
    string? ServiceLocation,
    long? EquipmentId,
    string? EquipmentSummary,
    long? AssignedStaffMemberId,
    string? AssignedStaffName,
    string? AssignedStaffPhone,
    ServicePriority Priority,
    ServiceRequestStatus Status,
    DateTime? PreferredVisitDate,
    string ProblemDescription,
    string? DiagnosticFindings = null,
    string? RecommendedScope = null,
    decimal? EstimatedLaborHours = null,
    DateTime? DiagnosedAt = null,
    DateTime? ClosedAt = null,
    DateTime CreatedAt = default,
    DateTime UpdatedAt = default,
    IReadOnlyList<ServiceRequestAttachmentDto>? Attachments = null
);
