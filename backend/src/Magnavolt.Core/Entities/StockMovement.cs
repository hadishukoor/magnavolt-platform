using System;

namespace Magnavolt.Core.Entities;

public class StockMovement
{
    public long Id { get; set; }
    public long PartId { get; set; }
    public Part Part { get; set; } = null!;

    public string MovementType { get; set; } = string.Empty; // "InitialStock", "ManualAdjustment", "CatalogSync", "JobConsumption", "JobPartAdjustment", "JobPartRemoved", "JobCancellationReturn", "QuickFixConsumption", "PublicOrderSale", "OrderCancellationReturn"
    public int QuantityBefore { get; set; }
    public int QuantityDelta { get; set; }
    public int QuantityAfter { get; set; }

    public string? ReferenceType { get; set; } // "ServiceRequest", "Invoice", "SparePartsOrder", "ExcelSync", "Manual"
    public long? ReferenceId { get; set; }
    public string? ReferenceCode { get; set; } // "SR-2026-0042", "PO-2026-0010"
    public string Reason { get; set; } = string.Empty;
    public string? Notes { get; set; }

    public long? PerformedByUserId { get; set; }
    public string? PerformedByUserName { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
