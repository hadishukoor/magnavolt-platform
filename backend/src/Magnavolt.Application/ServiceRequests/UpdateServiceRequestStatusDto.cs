using Magnavolt.Core.Enums;

namespace Magnavolt.Application.ServiceRequests;

public record UpdateServiceRequestStatusDto(
    ServiceRequestStatus Status,
    DateTime? ClosedAt = null,
    string? OverrideReason = null
);
