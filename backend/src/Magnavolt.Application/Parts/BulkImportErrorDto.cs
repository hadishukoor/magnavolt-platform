namespace Magnavolt.Application.Parts;

public record BulkImportErrorDto(
    int RowNumber,
    string? PartNumber,
    string ErrorMessage
);
