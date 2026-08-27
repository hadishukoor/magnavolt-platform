namespace Magnavolt.Application.ServiceRequests;

public record UpdateServiceRequestLocationDto(
    string? LocationName = null,
    string? LocationArea = null,
    string? ServiceAddress = null,
    string? LandmarkNotes = null,
    string? MapUrl = null,
    double? Latitude = null,
    double? Longitude = null
);
