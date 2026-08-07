using Magnavolt.Core.Enums;

namespace Magnavolt.Application.Invoices;

public record UpdateInvoiceStatusDto(
    InvoiceStatus Status
);
