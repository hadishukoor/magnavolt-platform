using Magnavolt.Application.Invoices;

namespace Magnavolt.Application.ServiceRequests;

public record ServiceRequestCompletionResultDto(
    ServiceRequestDto ServiceRequest,
    InvoiceDto Invoice
);
