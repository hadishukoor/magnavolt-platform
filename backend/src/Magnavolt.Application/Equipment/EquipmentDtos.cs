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

public record EquipmentHistoryDto(
    EquipmentDto Equipment,
    ClientCompanySummaryDto? Company,
    List<EquipmentCustomerContactDto> Contacts,
    List<EquipmentServiceRequestSummaryDto> ServiceRequests,
    List<EquipmentServiceHistoryItemDto> ServiceHistories,
    List<EquipmentPartConsumedDto> ConsumedParts,
    int TotalJobsCount,
    int OpenJobsCount,
    int CompletedJobsCount,
    decimal TotalPartsCost
);

public record ClientCompanySummaryDto(
    long Id,
    string CompanyName,
    string? TradeLicenseNumber,
    string? TrnNumber,
    string? Address,
    string? City,
    string? ContactPhone,
    string? ContactEmail
);

public record EquipmentCustomerContactDto(
    long Id,
    string FullName,
    string Email,
    string Phone
);

public record EquipmentServiceRequestSummaryDto(
    long Id,
    string ReferenceCode,
    string Status,
    string Priority,
    string ServiceType,
    string ProblemDescription,
    string? DiagnosticFindings,
    string? AssignedStaffName,
    DateTime CreatedAt,
    DateTime? ClosedAt
);

public record EquipmentServiceHistoryItemDto(
    long Id,
    long ServiceRequestId,
    string? ServiceRequestReferenceCode,
    DateTime VisitDate,
    string WorkSummary,
    string? PerformedByName
);

public record EquipmentPartConsumedDto(
    long Id,
    long ServiceRequestId,
    string ServiceRequestReferenceCode,
    string PartNumber,
    string PartName,
    int Quantity,
    decimal UnitPrice,
    decimal TotalPrice,
    DateTime CreatedAt
);
