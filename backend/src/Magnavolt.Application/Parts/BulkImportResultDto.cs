namespace Magnavolt.Application.Parts;

public record BulkImportResultDto(
    bool Success,
    int TotalImported,
    IReadOnlyList<BulkImportErrorDto> Errors
);
