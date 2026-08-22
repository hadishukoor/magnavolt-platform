namespace Magnavolt.Application.Parts;

public record BulkSyncConflictDto(
    int RowNumber,
    string PartNumber,
    string Message,
    DateTime? DatabaseUpdatedAt,
    DateTime? SpreadsheetUpdatedAt
);
