namespace Magnavolt.Application.Parts;

public record BulkSyncPartsDto(
    IReadOnlyList<BulkSyncPartItemDto> Items
);
