namespace Magnavolt.Application.Companies;

public record ClientCompanyDto(
    long Id,
    string CompanyName,
    string? TradeLicenseNumber,
    string? TrnNumber,
    string? Address,
    string? City,
    string? ContactPhone,
    string? ContactEmail,
    string? Website,
    int TotalCustomersCount,
    int TotalEquipmentCount,
    int TotalServiceTicketsCount,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record CreateClientCompanyDto(
    string CompanyName,
    string? TradeLicenseNumber = null,
    string? TrnNumber = null,
    string? Address = null,
    string? City = "Abu Dhabi",
    string? ContactPhone = null,
    string? ContactEmail = null,
    string? Website = null
);

public record UpdateClientCompanyDto(
    string CompanyName,
    string? TradeLicenseNumber = null,
    string? TrnNumber = null,
    string? Address = null,
    string? City = "Abu Dhabi",
    string? ContactPhone = null,
    string? ContactEmail = null,
    string? Website = null
);
