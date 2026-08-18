using System;

namespace Magnavolt.Core.Entities;

public class ServiceRequestPart
{
    public long Id { get; set; }
    public long ServiceRequestId { get; set; }
    public ServiceRequest ServiceRequest { get; set; } = null!;
    public long? PartId { get; set; }
    public Part? Part { get; set; }

    public string PartSource { get; set; } = "Catalog"; // "Catalog" | "External"
    public string PartNumber { get; set; } = string.Empty;
    public string PartName { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Supplier { get; set; }
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; } = 0.00m;
    public decimal TotalPrice { get; set; } = 0.00m;
    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
