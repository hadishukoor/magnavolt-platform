namespace Magnavolt.Application.QuickFix;

public record QuickFixRequestDto(
    string ScopeOfWork,
    long? CustomerId = null,
    string? CustomerName = null,
    string? CustomerFirstName = null,
    string? CustomerLastName = null,
    string? CustomerPhone = null,
    string? CustomerEmail = null,
    string? CompanyName = null,
    long? EquipmentId = null,
    long? AssignedStaffMemberId = null,
    decimal LaborCharge = 0.00m,
    IReadOnlyList<QuickFixPartItemDto>? Parts = null,
    decimal DiscountAmount = 0.00m,
    bool IsVatApplied = false,
    decimal? VatRate = null,
    string PaymentTerms = "Immediate Payment",
    QuickFixPaymentInputDto? ImmediatePayment = null,
    string? Notes = null,
    string? LocationName = null,
    string? LocationArea = null,
    string? ServiceAddress = null,
    string? LandmarkNotes = null,
    string? MapUrl = null
);
