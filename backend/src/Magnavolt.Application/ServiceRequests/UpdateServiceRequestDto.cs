using Magnavolt.Core.Enums;

namespace Magnavolt.Application.ServiceRequests;

public record UpdateServiceRequestDto(
    string? BusinessName = null,
    string? ContactPerson = null,
    string? CustomerPhone = null,
    string? WhatsAppNumber = null,
    string? LocationName = null,
    string? LocationArea = null,
    string? ServiceAddress = null,
    string? LandmarkNotes = null,
    string? MapUrl = null,
    string ProblemDescription = "",
    ServicePriority? Priority = null,
    ServiceRequestType? ServiceType = null,
    DateTime? PreferredVisitDate = null,
    string? EquipmentType = null,
    string? EquipmentModel = null,
    string? AdditionalNotes = null
);
