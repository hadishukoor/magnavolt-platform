namespace Magnavolt.Application.Parts;

public record BulkCreatePartsDto(
    IReadOnlyList<BulkCreatePartItemDto> Items
);
