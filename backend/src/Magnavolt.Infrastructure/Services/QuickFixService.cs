using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Invoices;
using Magnavolt.Application.QuickFix;
using Magnavolt.Application.ServiceRequests;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class QuickFixService : IQuickFixService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;

    public QuickFixService(MagnavoltDbContext dbContext, ICurrentUserService currentUserService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
    }

    public async Task<Result<QuickFixResultDto>> CreateQuickFixAsync(QuickFixRequestDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.ScopeOfWork))
        {
            return Result.Failure<QuickFixResultDto>(new Error("QuickFix.EmptyScope", "Scope of work is required for Quick Fix jobs."));
        }

        // 1. Resolve Customer & Company
        Customer? customer = null;
        if (request.CustomerId.HasValue)
        {
            customer = await _dbContext.Customers
                .Include(c => c.Company)
                .FirstOrDefaultAsync(c => c.Id == request.CustomerId.Value, cancellationToken);

            if (customer is null)
            {
                return Result.Failure<QuickFixResultDto>(new Error("QuickFix.CustomerNotFound", $"Customer with ID {request.CustomerId.Value} was not found."));
            }
        }
        else
        {
            var rawName = !string.IsNullOrWhiteSpace(request.CustomerName)
                ? request.CustomerName.Trim()
                : $"{request.CustomerFirstName} {request.CustomerLastName}".Trim();

            string firstName;
            string lastName;

            if (!string.IsNullOrWhiteSpace(rawName))
            {
                var parts = rawName.Split(' ', 2, StringSplitOptions.RemoveEmptyEntries);
                firstName = parts[0];
                lastName = parts.Length > 1 ? parts[1] : string.Empty;
            }
            else
            {
                firstName = !string.IsNullOrWhiteSpace(request.CustomerFirstName) ? request.CustomerFirstName.Trim() : "QuickFix";
                lastName = !string.IsNullOrWhiteSpace(request.CustomerLastName) ? request.CustomerLastName.Trim() : "Client";
            }

            var phone = !string.IsNullOrWhiteSpace(request.CustomerPhone) ? request.CustomerPhone.Trim() : "+971000000000";
            var email = !string.IsNullOrWhiteSpace(request.CustomerEmail) ? request.CustomerEmail.Trim() : string.Empty;

            Company? company = null;
            if (!string.IsNullOrWhiteSpace(request.CompanyName))
            {
                var compName = request.CompanyName.Trim();
                company = await _dbContext.Companies.FirstOrDefaultAsync(c => c.CompanyName.ToLower() == compName.ToLower(), cancellationToken);
                if (company is null)
                {
                    company = new Company
                    {
                        CompanyName = compName,
                        City = "Dubai",
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };
                    _dbContext.Companies.Add(company);
                    await _dbContext.SaveChangesAsync(cancellationToken);
                }
            }

            customer = new Customer
            {
                CompanyId = company?.Id,
                FirstName = firstName,
                LastName = lastName,
                Phone = phone,
                Email = email,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            _dbContext.Customers.Add(customer);
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        // 2. Validate Equipment
        if (request.EquipmentId.HasValue)
        {
            var equipExists = await _dbContext.Equipment.AnyAsync(e => e.Id == request.EquipmentId.Value, cancellationToken);
            if (!equipExists)
            {
                return Result.Failure<QuickFixResultDto>(new Error("QuickFix.EquipmentNotFound", $"Equipment with ID {request.EquipmentId.Value} was not found."));
            }
        }

        // 3. Validate Spare Parts
        var invoiceItems = new List<InvoiceItem>();
        decimal partsSubtotal = 0.00m;

        if (request.Parts != null && request.Parts.Count > 0)
        {
            foreach (var partDto in request.Parts)
            {
                if (string.IsNullOrWhiteSpace(partDto.ItemDescription))
                {
                    return Result.Failure<QuickFixResultDto>(new Error("QuickFix.InvalidPartDescription", "Part item description is required."));
                }
                if (partDto.Quantity <= 0)
                {
                    return Result.Failure<QuickFixResultDto>(new Error("QuickFix.InvalidQuantity", "Part quantity must be greater than zero."));
                }
                if (partDto.UnitPrice < 0)
                {
                    return Result.Failure<QuickFixResultDto>(new Error("QuickFix.InvalidUnitPrice", "Part unit price cannot be negative."));
                }

                if (partDto.PartId.HasValue)
                {
                    var part = await _dbContext.Parts.FirstOrDefaultAsync(p => p.Id == partDto.PartId.Value, cancellationToken);
                    if (part is null)
                    {
                        return Result.Failure<QuickFixResultDto>(new Error("QuickFix.PartNotFound", $"Referenced part ID {partDto.PartId.Value} was not found."));
                    }
                }

                var lineTotal = partDto.Quantity * partDto.UnitPrice;
                partsSubtotal += lineTotal;

                invoiceItems.Add(new InvoiceItem
                {
                    PartId = partDto.PartId,
                    ItemDescription = partDto.ItemDescription,
                    Quantity = partDto.Quantity,
                    UnitPrice = partDto.UnitPrice,
                    TotalPrice = lineTotal
                });
            }
        }

        // 4. Add Labor Charge line item if > 0
        var laborCharge = Math.Max(0.00m, request.LaborCharge);
        if (laborCharge > 0)
        {
            invoiceItems.Insert(0, new InvoiceItem
            {
                PartId = null,
                ItemDescription = "Labor & Quick Fix Service Charge",
                Quantity = 1,
                UnitPrice = laborCharge,
                TotalPrice = laborCharge
            });
        }

        if (invoiceItems.Count == 0)
        {
            return Result.Failure<QuickFixResultDto>(new Error("QuickFix.EmptyItems", "Quick Fix must include at least a labor charge or one spare part line item."));
        }

        // 5. Server-Authoritative Commercial Calculation
        var primaryCompany = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken);
        var grossSubtotal = laborCharge + partsSubtotal;
        var discountAmount = Math.Max(0.00m, request.DiscountAmount);

        if (discountAmount > grossSubtotal)
        {
            return Result.Failure<QuickFixResultDto>(new Error("QuickFix.InvalidDiscount", "Discount amount cannot exceed total subtotal."));
        }

        var taxableSubtotal = grossSubtotal - discountAmount;
        var vatRate = request.VatRate ?? primaryCompany?.DefaultVatRate ?? 5.00m;

        if (vatRate < 0 || vatRate > 100)
        {
            return Result.Failure<QuickFixResultDto>(new Error("QuickFix.InvalidVatRate", "VAT rate must be between 0% and 100%."));
        }

        var isVatApplied = request.IsVatApplied;
        var vatAmount = isVatApplied ? Math.Round(taxableSubtotal * (vatRate / 100.00m), 2, MidpointRounding.AwayFromZero) : 0.00m;
        var grandTotal = taxableSubtotal + vatAmount;

        // 6. Assign Technician
        var assignedStaffId = request.AssignedStaffMemberId;
        if (!assignedStaffId.HasValue && _currentUserService.StaffMemberId.HasValue)
        {
            assignedStaffId = _currentUserService.StaffMemberId.Value;
        }

        var currentYear = DateTime.UtcNow.Year;

        // 7. Create ServiceRequest (ServiceType = QuickFix)
        var srCountThisYear = await _dbContext.ServiceRequests.CountAsync(sr => sr.CreatedAt.Year == currentYear, cancellationToken);
        var srRefCode = $"SR-{currentYear}-{(srCountThisYear + 1):D4}";

        var serviceRequest = new ServiceRequest
        {
            ReferenceCode = srRefCode,
            CustomerId = customer.Id,
            EquipmentId = request.EquipmentId,
            AssignedStaffMemberId = assignedStaffId,
            BusinessName = customer.Company?.CompanyName ?? $"{customer.FirstName} {customer.LastName}".Trim(),
            ContactPerson = $"{customer.FirstName} {customer.LastName}".Trim(),
            CustomerPhone = customer.Phone,
            WhatsAppNumber = customer.Phone,
            LocationArea = customer.Company?.City ?? "Dubai",
            ServiceAddress = customer.Company?.Address ?? "UAE Commercial Location",
            Priority = ServicePriority.Normal,
            Status = ServiceRequestStatus.Completed,
            ServiceType = ServiceRequestType.QuickFix,
            ProblemDescription = request.ScopeOfWork,
            DiagnosticFindings = "Direct Quick Fix service execution",
            RecommendedScope = request.ScopeOfWork,
            EstimatedLaborHours = 1.00m,
            DiagnosedAt = DateTime.UtcNow,
            ClosedAt = DateTime.UtcNow,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.ServiceRequests.Add(serviceRequest);
        await _dbContext.SaveChangesAsync(cancellationToken);

        // 8. Create Direct Invoice (InvoiceType = QuickFix, QuotationId = null)
        var invCountThisYear = await _dbContext.Invoices.CountAsync(i => i.CreatedAt.Year == currentYear, cancellationToken);
        var invoiceNumber = $"INV-{currentYear}-{(invCountThisYear + 1):D4}";
        var issuedAt = DateTime.UtcNow;

        var invoice = new Invoice
        {
            InvoiceNumber = invoiceNumber,
            QuotationId = null,
            ServiceRequestId = serviceRequest.Id,
            InvoiceType = InvoiceType.QuickFix,
            Status = InvoiceStatus.Issued,
            PaymentTerms = request.PaymentTerms,
            CurrencyCode = primaryCompany?.DefaultCurrency ?? "AED",
            Subtotal = grossSubtotal,
            DiscountAmount = discountAmount,
            TaxableSubtotal = taxableSubtotal,
            IsVatApplied = isVatApplied,
            VatRate = vatRate,
            VatAmount = vatAmount,
            GrandTotal = grandTotal,
            AmountPaid = 0.00m,
            BalanceDue = grandTotal,
            IssuedAt = issuedAt,
            DueDate = issuedAt.AddDays(30),
            FinalizedAt = issuedAt,
            WarrantyDuration = 30,
            WarrantyUnit = "Days",
            WarrantyDescription = "Standard Quick Fix service warranty",
            ScopeSummary = request.ScopeOfWork,
            Notes = request.Notes,
            PreparedByStaffId = assignedStaffId,
            CreatedAt = issuedAt,
            Items = invoiceItems
        };

        _dbContext.Invoices.Add(invoice);
        await _dbContext.SaveChangesAsync(cancellationToken);

        // 9. Process Immediate Payment if collected
        if (request.ImmediatePayment != null && request.ImmediatePayment.Amount > 0)
        {
            if (request.ImmediatePayment.Amount > grandTotal)
            {
                return Result.Failure<QuickFixResultDto>(new Error("QuickFix.PaymentExceedsTotal", "Immediate payment cannot exceed grand total."));
            }

            var payment = new InvoicePayment
            {
                InvoiceId = invoice.Id,
                Amount = request.ImmediatePayment.Amount,
                PaymentDate = DateTime.UtcNow,
                PaymentMethod = !string.IsNullOrWhiteSpace(request.ImmediatePayment.PaymentMethod) ? request.ImmediatePayment.PaymentMethod : "Cash",
                PaymentReference = request.ImmediatePayment.PaymentReference,
                Notes = request.ImmediatePayment.Notes,
                CreatedAt = DateTime.UtcNow
            };

            _dbContext.InvoicePayments.Add(payment);

            invoice.AmountPaid = request.ImmediatePayment.Amount;
            invoice.BalanceDue = Math.Max(0.00m, grandTotal - invoice.AmountPaid);
            invoice.Status = invoice.AmountPaid >= grandTotal ? InvoiceStatus.Paid : InvoiceStatus.PartiallyPaid;

            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        // 10. Audit Log
        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "QuickFix",
            EntityId = invoice.Id,
            Action = $"Completed Quick Fix {invoice.InvoiceNumber} for AED {grandTotal:N2}. Paid: AED {invoice.AmountPaid:N2} via {(invoice.Payments.FirstOrDefault()?.PaymentMethod ?? "Deferred Terms")}.",
            PerformedByUserId = 1,
            CreatedAt = DateTime.UtcNow
        });
        await _dbContext.SaveChangesAsync(cancellationToken);

        // 11. Return Results
        var srDto = new ServiceRequestDto(
            serviceRequest.Id,
            serviceRequest.ReferenceCode,
            serviceRequest.CustomerId,
            $"{customer.FirstName} {customer.LastName}",
            customer.Company?.CompanyName,
            null,
            serviceRequest.EquipmentId,
            null,
            serviceRequest.AssignedStaffMemberId,
            null,
            null,
            serviceRequest.Priority,
            serviceRequest.Status,
            null,
            serviceRequest.ProblemDescription,
            serviceRequest.DiagnosticFindings,
            serviceRequest.RecommendedScope,
            serviceRequest.EstimatedLaborHours,
            serviceRequest.DiagnosedAt,
            serviceRequest.ClosedAt,
            serviceRequest.CreatedAt,
            serviceRequest.UpdatedAt,
            new List<ServiceRequestAttachmentDto>(),
            serviceRequest.ServiceType
        );

        var itemDtos = invoice.Items.Select(i =>
        {
            var isLabor = i.PartId == null;
            if (isLabor)
            {
                return new InvoiceItemDto(
                    i.Id,
                    i.ItemDescription,
                    null,
                    null,
                    i.TotalPrice,
                    null,
                    "Labor",
                    i.TotalPrice
                );
            }

            return new InvoiceItemDto(
                i.Id,
                i.ItemDescription,
                i.Quantity,
                i.UnitPrice,
                i.TotalPrice,
                i.PartId,
                "Part",
                null
            );
        }).ToList();

        var paymentDtos = invoice.Payments.Select(p => new InvoicePaymentDto(
            p.Id,
            p.InvoiceId,
            p.Amount,
            p.PaymentDate,
            p.PaymentMethod,
            p.PaymentReference,
            p.Notes,
            p.CreatedAt
        )).ToList();

        var invDto = new InvoiceDto(
            invoice.Id,
            invoice.InvoiceNumber,
            invoice.QuotationId,
            null,
            invoice.ServiceRequestId,
            customer.Id,
            $"{customer.FirstName} {customer.LastName}",
            customer.CompanyId,
            customer.Company?.CompanyName,
            invoice.Status,
            invoice.PaymentTerms,
            invoice.IssuedAt,
            invoice.DueDate,
            invoice.WarrantyDuration,
            invoice.WarrantyUnit ?? "Days",
            invoice.WarrantyDescription ?? "Standard warranty",
            invoice.ScopeSummary ?? "Quick Fix",
            "Assigned Technician",
            invoice.PreparedByStaffId,
            "Service Technician",
            "Field Engineer",
            null,
            null,
            null,
            null,
            null,
            null,
            false,
            primaryCompany?.BankName ?? "CBD",
            primaryCompany?.BankAccountName ?? "MAGNAVOLT",
            primaryCompany?.Iban ?? "AE48",
            primaryCompany?.SwiftCode ?? "CBDUAE2X",
            invoice.Notes,
            invoice.Subtotal,
            invoice.GrandTotal,
            invoice.AmountPaid,
            invoice.BalanceDue,
            itemDtos,
            invoice.CreatedAt,
            paymentDtos,
            invoice.InvoiceType,
            invoice.DiscountAmount,
            invoice.TaxableSubtotal,
            invoice.IsVatApplied,
            invoice.VatRate,
            invoice.VatAmount,
            invoice.FinalizedAt
        );

        return Result.Success(new QuickFixResultDto(srDto, invDto));
    }
}
