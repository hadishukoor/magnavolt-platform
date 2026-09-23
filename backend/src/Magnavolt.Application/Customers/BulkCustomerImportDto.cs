namespace Magnavolt.Application.Customers;

public record BulkCustomerImportRowDto(
    int RowNumber,
    string CustomerName,
    string? CompanyName = null,
    string? Phone = null,
    string? Email = null,
    string? Address = null,
    string? City = null,
    string? Emirate = null,
    string? FacilityLocationName = null,
    string? TrnNumber = null,
    string? Notes = null
);

public record BulkCustomerImportPreviewRowDto(
    int RowNumber,
    string CustomerName,
    string? CompanyName,
    string Phone,
    string? Email,
    string? City,
    string Status, // "READY" | "EXISTS" | "ERROR"
    string Message,
    bool IsCompanyExisting,
    bool IsCustomerExisting
);

public record BulkCustomerImportPreviewResultDto(
    int TotalRows,
    int ReadyCount,
    int ExistingCount,
    int ErrorCount,
    List<BulkCustomerImportPreviewRowDto> Rows
);

public record BulkCustomerImportExecuteRequestDto(
    List<BulkCustomerImportRowDto> Rows
);

public record BulkCustomerImportExecuteResultDto(
    int TotalImported,
    int TotalSkipped,
    int ErrorsCount,
    List<long> ImportedCustomerIds,
    List<string> Messages
);
