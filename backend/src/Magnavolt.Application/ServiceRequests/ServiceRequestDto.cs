using Magnavolt.Core.Enums;

namespace Magnavolt.Application.ServiceRequests;

public record ServiceRequestDto(
    long Id,
    string ReferenceCode,
    long CustomerId,
    string CustomerName,
    string? CompanyName,
    long? EquipmentId,
    string? EquipmentSummary,
    ServicePriority Priority,
    ServiceRequestStatus Status,
    DateTime? PreferredVisitDate,
    string ProblemDescription,
    DateTime? ClosedAt,
    DateTime CreatedAt,
    DateTime UpdatedAt
);
