using Magnavolt.Application.Invoices;
using Magnavolt.Application.ServiceRequests;

namespace Magnavolt.Application.QuickFix;

public record QuickFixResultDto(
    ServiceRequestDto ServiceRequest,
    InvoiceDto Invoice
);
