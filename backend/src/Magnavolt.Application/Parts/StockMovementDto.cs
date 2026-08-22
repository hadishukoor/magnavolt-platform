using System;

namespace Magnavolt.Application.Parts;

public record StockMovementDto(
    long Id,
    long PartId,
    string MovementType,
    int QuantityBefore,
    int QuantityDelta,
    int QuantityAfter,
    string? ReferenceType,
    long? ReferenceId,
    string? ReferenceCode,
    string Reason,
    string? Notes,
    long? PerformedByUserId,
    string? PerformedByUserName,
    DateTime CreatedAt
);
