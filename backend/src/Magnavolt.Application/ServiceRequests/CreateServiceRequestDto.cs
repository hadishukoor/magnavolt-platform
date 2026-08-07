using Magnavolt.Core.Enums;

namespace Magnavolt.Application.ServiceRequests;

public record CreateServiceRequestDto(
    long CustomerId,
    long? EquipmentId,
    ServicePriority Priority,
    DateTime? PreferredVisitDate,
    string ProblemDescription
);
