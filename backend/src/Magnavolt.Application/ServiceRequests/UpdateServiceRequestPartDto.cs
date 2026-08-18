using System.ComponentModel.DataAnnotations;

namespace Magnavolt.Application.ServiceRequests;

public record UpdateServiceRequestPartDto(
    [Range(1, 1000, ErrorMessage = "Quantity must be between 1 and 1000.")]
    int Quantity,

    [Range(0.0, 1000000.0, ErrorMessage = "Unit price must be non-negative.")]
    decimal? UnitPriceOverride = null,

    string? Notes = null
);
