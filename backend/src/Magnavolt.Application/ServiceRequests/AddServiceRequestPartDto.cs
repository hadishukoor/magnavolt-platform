using System.ComponentModel.DataAnnotations;

namespace Magnavolt.Application.ServiceRequests;

public record AddServiceRequestPartDto(
    long? PartId = null,
    string? PartSource = "Catalog", // "Catalog" | "External"
    string? PartName = null,
    string? PartNumber = null,
    string? Description = null,
    string? Supplier = null,

    [Range(1, 1000, ErrorMessage = "Quantity must be between 1 and 1000.")]
    int Quantity = 1,

    [Range(0.0, 1000000.0, ErrorMessage = "Unit price must be non-negative.")]
    decimal? UnitPrice = null,

    [Range(0.0, 1000000.0, ErrorMessage = "Unit price override must be non-negative.")]
    decimal? UnitPriceOverride = null,

    string? Notes = null,
    bool SaveToMasterCatalog = false
);
