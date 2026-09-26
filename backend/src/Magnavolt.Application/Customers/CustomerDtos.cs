namespace Magnavolt.Application.Customers;

public record CustomerSearchDto(
    long Id,
    string FirstName,
    string LastName,
    string FullName,
    string Email,
    string Phone,
    long? CompanyId,
    string? CompanyName,
    string? TrnNumber,
    string? PrimaryAddress,
    string? PrimaryArea,
    string? PrimaryCity,
    int LocationsCount,
    List<CustomerLocationDto> Locations,
    int TotalServiceRequests = 0,
    int TotalQuotations = 0,
    int TotalInvoices = 0,
    bool IsArchived = false,
    bool CanPermanentlyDelete = false,
    DateTime? LastActiveAt = null
);

public record CustomerDetailDto(
    long Id,
    string FirstName,
    string LastName,
    string FullName,
    string Email,
    string Phone,
    long? CompanyId,
    string? CompanyName,
    string? TradeLicenseNumber,
    string? TrnNumber,
    string? CompanyAddress,
    string? CompanyCity,
    string? CompanyPhone,
    string? CompanyEmail,
    string? PrimaryAddress,
    string? PrimaryArea,
    string? PrimaryCity,
    List<CustomerLocationDto> Locations,
    bool IsArchived,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record QuickCreateCustomerDto(
    string? CompanyName = null,
    string? FirstName = null,
    string? LastName = null,
    string? ContactPerson = null,
    string? Phone = null,
    string? Email = null,
    string? TrnNumber = null,
    string? TradeLicenseNumber = null,
    // Initial Location Details (Optional)
    string? LocationName = null,
    string? Address = null,
    string? Area = null,
    string? City = "Dubai",
    string? LandmarkNotes = null,
    string? MapUrl = null,
    double? Latitude = null,
    double? Longitude = null,
    long? CompanyId = null
);

public record UpdateCustomerDto(
    string FirstName,
    string LastName,
    string? Email,
    string Phone,
    long? CompanyId = null,
    string? CompanyName = null,
    string? TrnNumber = null,
    string? TradeLicenseNumber = null,
    string? PrimaryAddress = null,
    string? PrimaryArea = null,
    string? PrimaryCity = null,
    string? PrimaryLandmarkNotes = null
);

public record CustomerServiceRequestSummaryDto(
    long Id,
    string ReferenceCode,
    string Priority,
    string Status,
    string ServiceType,
    string ProblemDescription,
    string? EquipmentSummary,
    DateTime CreatedAt,
    DateTime? PreferredVisitDate
);

public record CustomerQuotationSummaryDto(
    long Id,
    string QuotationNumber,
    string QuotationType,
    string Status,
    decimal GrandTotal,
    string CurrencyCode,
    DateTime CreatedAt
);

public record CustomerInvoiceSummaryDto(
    long Id,
    string InvoiceNumber,
    string InvoiceType,
    string Status,
    decimal GrandTotal,
    decimal AmountPaid,
    decimal BalanceDue,
    string CurrencyCode,
    DateTime IssuedAt
);

public record CustomerEquipmentSummaryDto(
    long Id,
    string EquipmentType,
    string Brand,
    string Model,
    string SerialNumber,
    string? LocationNotes
);

public record CustomerHistoryDto(
    CustomerDetailDto Customer,
    IReadOnlyList<CustomerServiceRequestSummaryDto> ServiceRequests,
    IReadOnlyList<CustomerQuotationSummaryDto> Quotations,
    IReadOnlyList<CustomerInvoiceSummaryDto> Invoices,
    IReadOnlyList<CustomerEquipmentSummaryDto> Equipment,
    int TotalJobs,
    int TotalQuotations,
    int TotalInvoices,
    decimal TotalInvoicedAmount,
    decimal TotalOutstandingBalance,
    bool CanPermanentlyDelete,
    string? DeleteBlockedReason
);
