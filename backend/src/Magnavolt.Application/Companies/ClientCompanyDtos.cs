namespace Magnavolt.Application.Companies;

public record ClientCompanyDto(
    long Id,
    string CompanyName,
    string? TradeLicenseNumber,
    string? TrnNumber,
    string? Address,
    string? City,
    string? ContactPhone,
    string? ContactEmail,
    string? Website,
    int TotalCustomersCount,
    int TotalFacilitiesCount,
    int TotalServiceTicketsCount,
    int ActiveJobsCount,
    bool IsArchived,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record CorporateContactDto(
    long Id,
    string FullName,
    string? Email,
    string? Phone,
    bool IsArchived
);

public record CorporateFacilityDto(
    long Id,
    long CustomerId,
    string LocationName,
    string Address,
    string? Area,
    string City,
    bool IsPrimary,
    string? ContactPerson,
    string? ContactPhone
);

public record CorporateServiceJobDto(
    long Id,
    string ReferenceCode,
    string? EquipmentSummary,
    string ProblemDescription,
    string Status,
    DateTime CreatedAt
);

public record CorporateQuotationDto(
    long Id,
    string QuotationNumber,
    string QuotationType,
    decimal GrandTotal,
    string CurrencyCode,
    string Status,
    DateTime CreatedAt
);

public record CorporateInvoiceDto(
    long Id,
    string InvoiceNumber,
    string InvoiceType,
    decimal GrandTotal,
    decimal AmountPaid,
    decimal BalanceDue,
    string Status,
    DateTime IssuedAt
);

public record CorporateAccountProfileDto(
    long Id,
    string CompanyName,
    string? TradeLicenseNumber,
    string? TrnNumber,
    string? Address,
    string? City,
    string? ContactPhone,
    string? ContactEmail,
    string? Website,
    int TotalCustomersCount,
    int TotalFacilitiesCount,
    int TotalServiceTicketsCount,
    int ActiveJobsCount,
    int CompletedJobsCount,
    decimal TotalInvoicedAmount,
    decimal TotalOutstandingBalance,
    bool IsArchived,
    List<CorporateContactDto> Contacts,
    List<CorporateFacilityDto> Facilities,
    List<CorporateServiceJobDto> RecentJobs,
    List<CorporateQuotationDto> Quotations,
    List<CorporateInvoiceDto> Invoices,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record CreateClientCompanyDto(
    string CompanyName,
    string? TradeLicenseNumber = null,
    string? TrnNumber = null,
    string? Address = null,
    string? City = "Abu Dhabi",
    string? ContactPhone = null,
    string? ContactEmail = null,
    string? Website = null
);

public record UpdateClientCompanyDto(
    string CompanyName,
    string? TradeLicenseNumber = null,
    string? TrnNumber = null,
    string? Address = null,
    string? City = "Abu Dhabi",
    string? ContactPhone = null,
    string? ContactEmail = null,
    string? Website = null
);
