using Magnavolt.Core.Enums;

namespace Magnavolt.Application.ServiceRequests;

public record CreateServiceRequestDto(
    long? CustomerId = null,
    string? BusinessName = null,
    string? ContactPerson = null,
    string? Phone = null,
    string? WhatsAppNumber = null,
    string? LocationName = null,
    string? LocationArea = null,
    string? ServiceAddress = null,
    string? LandmarkNotes = null,
    string? MapUrl = null,
    double? Latitude = null,
    double? Longitude = null,
    string? EquipmentType = null,
    string? EquipmentModel = null,
    long? EquipmentId = null,
    long? AssignedStaffMemberId = null,
    ServicePriority Priority = ServicePriority.Normal,
    DateTime? PreferredVisitDate = null,
    string ProblemDescription = "",
    string? AdditionalNotes = null,
    ServiceRequestType ServiceType = ServiceRequestType.Standard
);
