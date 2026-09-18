namespace Magnavolt.Application.Customers;

public record CustomerSearchDto(
    long Id,
    string FirstName,
    string LastName,
    string FullName,
    string Email,
    string Phone,
    long? CompanyId,
    string? CompanyName,
    string? TrnNumber,
    string? PrimaryAddress,
    string? PrimaryArea,
    string? PrimaryCity,
    int LocationsCount,
    List<CustomerLocationDto> Locations,
    int TotalServiceRequests = 0,
    DateTime? LastActiveAt = null
);

public record CustomerDetailDto(
    long Id,
    string FirstName,
    string LastName,
    string FullName,
    string Email,
    string Phone,
    long? CompanyId,
    string? CompanyName,
    string? TradeLicenseNumber,
    string? TrnNumber,
    string? CompanyAddress,
    string? CompanyCity,
    string? CompanyPhone,
    string? CompanyEmail,
    string? PrimaryAddress,
    string? PrimaryArea,
    string? PrimaryCity,
    List<CustomerLocationDto> Locations,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record QuickCreateCustomerDto(
    string? CompanyName = null,
    string? FirstName = null,
    string? LastName = null,
    string? ContactPerson = null,
    string? Phone = null,
    string? Email = null,
    string? TrnNumber = null,
    string? TradeLicenseNumber = null,
    // Initial Location Details (Optional)
    string? LocationName = null,
    string? Address = null,
    string? Area = null,
    string? City = "Dubai",
    string? LandmarkNotes = null,
    string? MapUrl = null,
    double? Latitude = null,
    double? Longitude = null
);

public record UpdateCustomerDto(
    string FirstName,
    string LastName,
    string? Email,
    string Phone,
    long? CompanyId = null
);
