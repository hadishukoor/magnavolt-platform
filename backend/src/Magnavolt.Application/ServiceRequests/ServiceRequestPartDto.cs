namespace Magnavolt.Application.ServiceRequests;

public record ServiceRequestPartDto(
    long Id,
    long ServiceRequestId,
    long? PartId,
    string PartSource,
    string PartNumber,
    string PartName,
    int Quantity,
    decimal UnitPriceAed,
    decimal TotalPriceAed,
    string? Notes = null,
    string? Description = null,
    string? Supplier = null,
    string Status = "USED",
    long? QuotationId = null,
    string? QuotationNumber = null
);
