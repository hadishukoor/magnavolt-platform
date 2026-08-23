namespace Magnavolt.Application.Customers;

public record CustomerLocationDto(
    long Id,
    long CustomerId,
    string LocationName,
    string Address,
    string? Area,
    string City,
    string? LandmarkNotes,
    string? MapUrl,
    double? Latitude,
    double? Longitude,
    string? ContactPerson,
    string? ContactPhone,
    bool IsPrimary
);

public record CreateCustomerLocationDto(
    string LocationName,
    string Address,
    string? Area = null,
    string City = "Dubai",
    string? LandmarkNotes = null,
    string? MapUrl = null,
    double? Latitude = null,
    double? Longitude = null,
    string? ContactPerson = null,
    string? ContactPhone = null,
    bool IsPrimary = false
);
