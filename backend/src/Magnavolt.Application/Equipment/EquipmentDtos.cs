namespace Magnavolt.Application.Equipment;

public record EquipmentDto(
    long Id,
    long CompanyId,
    string? CompanyName,
    string EquipmentType,
    string Brand,
    string Model,
    string SerialNumber,
    string? LocationNotes,
    int ActiveServiceRequestsCount,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record CreateEquipmentDto(
    long CompanyId,
    string EquipmentType,
    string Brand,
    string Model,
    string SerialNumber,
    string? LocationNotes = null
);

public record UpdateEquipmentDto(
    string EquipmentType,
    string Brand,
    string Model,
    string SerialNumber,
    string? LocationNotes = null
);
