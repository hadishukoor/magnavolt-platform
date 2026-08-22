namespace Magnavolt.Application.Parts;

public record BulkSyncResultDto(
    bool Success,
    int CreatedCount,
    int UpdatedCount,
    int InventoryChangedCount,
    int UnchangedCount,
    IReadOnlyList<BulkImportErrorDto> Errors,
    IReadOnlyList<BulkSyncConflictDto> Conflicts
);
