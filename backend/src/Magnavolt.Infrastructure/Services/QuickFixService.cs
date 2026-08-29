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

    public QuickFixService(
        MagnavoltDbContext dbContext,
        ICurrentUserService currentUserService)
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

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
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

            // 3. Validate Spare Parts & Check Stock Availability
            var invoiceItems = new List<InvoiceItem>();
            var srpItems = new List<ServiceRequestPart>();
            var stockMovements = new List<StockMovement>();
            decimal partsSubtotal = 0.00m;
            var actorName = _currentUserService.Username ?? "Technician";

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

                    Part? part = null;
                    if (partDto.PartId.HasValue)
                    {
                        part = await _dbContext.Parts.AsNoTracking().FirstOrDefaultAsync(p => p.Id == partDto.PartId.Value && p.IsActive, cancellationToken);
                        if (part is null)
                        {
                            await transaction.RollbackAsync(cancellationToken);
                            return Result.Failure<QuickFixResultDto>(new Error("QuickFix.PartNotFound", $"Referenced part ID {partDto.PartId.Value} was not found or is inactive."));
                        }

                        // Database-Authoritative Atomic Conditional Stock Deduction
                        var rowsAffected = await _dbContext.Database.ExecuteSqlRawAsync(
                            "UPDATE `parts` SET `stock_quantity` = `stock_quantity` - {0}, `updated_at` = UTC_TIMESTAMP() WHERE `id` = {1} AND `stock_quantity` >= {0} AND `is_active` = 1",
                            new object[] { partDto.Quantity, part.Id },
                            cancellationToken);

                        if (rowsAffected == 0)
                        {
                            await transaction.RollbackAsync(cancellationToken);
                            return Result.Failure<QuickFixResultDto>(new Error("Part.InsufficientStock", $"Insufficient stock for {part.PartName}. Available inventory was allocated or is insufficient."));
                        }

                        var updatedPart = await _dbContext.Parts.FirstOrDefaultAsync(p => p.Id == part.Id, cancellationToken);
                        if (updatedPart != null)
                        {
                            updatedPart.StockStatus = updatedPart.StockQuantity > 0 ? PartStockStatus.InStock : PartStockStatus.OutOfStock;
                        }
                        var newStock = updatedPart?.StockQuantity ?? 0;
                        var oldStock = newStock + partDto.Quantity;

                        stockMovements.Add(new StockMovement
                        {
                            PartId = part.Id,
                            MovementType = "QuickFixConsumption",
                            QuantityBefore = oldStock,
                            QuantityDelta = -partDto.Quantity,
                            QuantityAfter = newStock,
                            ReferenceType = "QuickFix",
                            Reason = $"Emergency Quick Fix part consumption: {part.PartName} (x{partDto.Quantity})",
                            PerformedByUserId = _currentUserService.UserId,
                            PerformedByUserName = actorName,
                            CreatedAt = DateTime.UtcNow
                        });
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

                    srpItems.Add(new ServiceRequestPart
                    {
                        PartId = part?.Id,
                        PartSource = part != null ? "Catalog" : "External",
                        PartNumber = part?.PartNumber ?? "EXT-PART",
                        PartName = part?.PartName ?? partDto.ItemDescription,
                        Description = partDto.ItemDescription,
                        Quantity = partDto.Quantity,
                        UnitPrice = partDto.UnitPrice,
                        TotalPrice = lineTotal,
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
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
                return Result.Failure<QuickFixResultDto>(new Error("QuickFix.DiscountTooLarge", "Discount amount cannot exceed gross subtotal."));
            }

            var taxableSubtotal = Math.Max(0.00m, grossSubtotal - discountAmount);
            var isVatApplied = request.IsVatApplied;
            decimal vatRate = isVatApplied ? (request.VatRate.HasValue && request.VatRate.Value > 0 ? request.VatRate.Value : (primaryCompany?.DefaultVatRate ?? 5.00m)) : 0.00m;
            decimal vatAmount = isVatApplied ? Math.Round(taxableSubtotal * (vatRate / 100m), 2) : 0.00m;
            decimal grandTotal = taxableSubtotal + vatAmount;

            // 6. Assign Assigned Staff Member
            long assignedStaffId;
            if (request.AssignedStaffMemberId.HasValue)
            {
                var staffExists = await _dbContext.StaffMembers.AnyAsync(s => s.Id == request.AssignedStaffMemberId.Value, cancellationToken);
                if (!staffExists)
                {
                    return Result.Failure<QuickFixResultDto>(new Error("QuickFix.StaffNotFound", $"Staff member with ID {request.AssignedStaffMemberId.Value} was not found."));
                }
                assignedStaffId = request.AssignedStaffMemberId.Value;
            }
            else
            {
                var defaultStaff = await _dbContext.StaffMembers.FirstOrDefaultAsync(s => s.IsActive, cancellationToken);
                assignedStaffId = defaultStaff?.Id ?? 1;
            }

            if (_currentUserService.IsAuthenticated && _currentUserService.IsTechnician && _currentUserService.StaffMemberId.HasValue)
            {
                assignedStaffId = _currentUserService.StaffMemberId.Value;
            }

            var currentYear = DateTime.UtcNow.Year;

            // 7. Create ServiceRequest (ServiceType = QuickFix)
            var srCountThisYear = await _dbContext.ServiceRequests.CountAsync(sr => sr.CreatedAt.Year == currentYear, cancellationToken);
            var srRefCode = $"SR-{currentYear}-{(srCountThisYear + 1):D4}";
            while (await _dbContext.ServiceRequests.AnyAsync(s => s.ReferenceCode == srRefCode, cancellationToken))
            {
                srCountThisYear++;
                srRefCode = $"SR-{currentYear}-{(srCountThisYear + 1):D4}";
            }

            var locationArea = !string.IsNullOrWhiteSpace(request.LocationArea)
                ? request.LocationArea.Trim()
                : (customer.Company?.City ?? "Dubai");

            var serviceAddress = !string.IsNullOrWhiteSpace(request.ServiceAddress)
                ? request.ServiceAddress.Trim()
                : (customer.Company?.Address ?? "UAE Commercial Location");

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
                LocationName = request.LocationName?.Trim(),
                LocationArea = locationArea,
                ServiceAddress = serviceAddress,
                LandmarkNotes = request.LandmarkNotes?.Trim(),
                MapUrl = request.MapUrl?.Trim(),
                CreationSource = "QuickFix",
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

            // Add ServiceRequestParts attached to this SR
            foreach (var srp in srpItems)
            {
                srp.ServiceRequestId = serviceRequest.Id;
            }
            if (srpItems.Count > 0)
            {
                _dbContext.ServiceRequestParts.AddRange(srpItems);
            }

            // 8. Create Direct Invoice (InvoiceType = QuickFix, QuotationId = null)
            var invCountThisYear = await _dbContext.Invoices.CountAsync(i => i.CreatedAt.Year == currentYear, cancellationToken);
            var invoiceNumber = $"INV-{currentYear}-{(invCountThisYear + 1):D4}";
            while (await _dbContext.Invoices.AnyAsync(i => i.InvoiceNumber == invoiceNumber, cancellationToken))
            {
                invCountThisYear++;
                invoiceNumber = $"INV-{currentYear}-{(invCountThisYear + 1):D4}";
            }
            var issuedAt = DateTime.UtcNow;

            var invoice = new Invoice
            {
                InvoiceNumber = invoiceNumber,
                QuotationId = null,
                ServiceRequestId = serviceRequest.Id,
                CustomerId = customer.Id,
                CompanyId = customer.CompanyId,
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

            // Link StockMovements with ReferenceId and ReferenceCode
            foreach (var sm in stockMovements)
            {
                sm.ReferenceId = invoice.Id;
                sm.ReferenceCode = invoice.InvoiceNumber;
                sm.Reason = $"Consumed on Quick Fix {invoice.InvoiceNumber} ({serviceRequest.ReferenceCode})";
            }

            if (stockMovements.Count > 0)
            {
                _dbContext.StockMovements.AddRange(stockMovements);
            }

            // 10. Audit Log
            _dbContext.AuditLogs.Add(new AuditLog
            {
                EntityName = "QuickFix",
                EntityId = invoice.Id,
                Action = $"Completed Quick Fix {invoice.InvoiceNumber} for AED {grandTotal:N2}. Paid: AED {invoice.AmountPaid:N2} via {(invoice.Payments.FirstOrDefault()?.PaymentMethod ?? "Deferred Terms")}.",
                PerformedByUserId = _currentUserService.UserId ?? 1,
                CreatedAt = DateTime.UtcNow
            });

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            // 11. Return Results
            var equipmentSummary = !string.IsNullOrWhiteSpace(serviceRequest.EquipmentType) 
                ? $"{serviceRequest.EquipmentType} {serviceRequest.EquipmentModel}".Trim() 
                : null;

            var srDto = new ServiceRequestDto(
                serviceRequest.Id,
                serviceRequest.ReferenceCode,
                serviceRequest.CustomerId,
                $"{customer.FirstName} {customer.LastName}",
                customer.Company?.CompanyName,
                customer.Company?.Address ?? customer.Company?.City,
                serviceRequest.EquipmentId,
                equipmentSummary,
                serviceRequest.AssignedStaffMemberId,
                serviceRequest.AssignedStaffMember?.StaffName,
                serviceRequest.AssignedStaffMember?.PhoneNumber,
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
                serviceRequest.ServiceType,
                customer.Phone,
                customer.Email,
                customer.Company?.CompanyName,
                $"{customer.FirstName} {customer.LastName}",
                customer.Phone,
                customer.Company?.City,
                customer.Company?.Address,
                null,
                serviceRequest.EquipmentType,
                serviceRequest.EquipmentModel,
                serviceRequest.AdditionalNotes,
                null,
                0.00m,
                serviceRequest.LocationName,
                serviceRequest.MapUrl,
                serviceRequest.Latitude,
                serviceRequest.Longitude,
                serviceRequest.CreationSource,
                serviceRequest.CreatedByUserId,
                null,
                null,
                null,
                null,
                null,
                false,
                invoice.Id,
                invoice.InvoiceNumber,
                invoice.Status.ToString(),
                invoice.GrandTotal,
                invoice.AmountPaid,
                invoice.BalanceDue,
                true
            );

            var itemDtos = invoice.Items.Select(i =>
            {
                var isLabor = i.PartId == null;
                return new InvoiceItemDto(
                    i.Id,
                    i.ItemDescription,
                    isLabor ? null : i.Quantity,
                    isLabor ? null : i.UnitPrice,
                    i.TotalPrice,
                    i.PartId,
                    isLabor ? "Labor" : "Part",
                    isLabor ? i.TotalPrice : null
                );
            }).ToList();

            var staffMember = await _dbContext.StaffMembers.AsNoTracking().FirstOrDefaultAsync(s => s.Id == assignedStaffId, cancellationToken);
            var compSignatory = primaryCompany?.DocumentSignatory == "Manager"
                ? (!string.IsNullOrWhiteSpace(primaryCompany.ManagerName) ? primaryCompany.ManagerName : primaryCompany.OwnerName)
                : (!string.IsNullOrWhiteSpace(primaryCompany?.OwnerName) ? primaryCompany.OwnerName : primaryCompany?.ManagerName);
            var compSignatoryRole = primaryCompany?.DocumentSignatory == "Manager"
                ? (!string.IsNullOrWhiteSpace(primaryCompany.ManagerDesignation) ? primaryCompany.ManagerDesignation : "General Manager")
                : (!string.IsNullOrWhiteSpace(primaryCompany?.OwnerDesignation) ? primaryCompany.OwnerDesignation : "Managing Director");

            var invDto = new InvoiceDto(
                invoice.Id,
                invoice.InvoiceNumber,
                null,
                null,
                serviceRequest.Id,
                customer.Id,
                $"{customer.FirstName} {customer.LastName}",
                customer.CompanyId,
                customer.Company?.CompanyName,
                invoice.Status,
                invoice.PaymentTerms,
                invoice.IssuedAt,
                invoice.DueDate,
                invoice.WarrantyDuration,
                invoice.WarrantyUnit,
                invoice.WarrantyDescription,
                invoice.ScopeSummary,
                staffMember?.StaffName ?? "Technician",
                invoice.PreparedByStaffId,
                staffMember?.StaffName ?? "Technician",
                staffMember?.Expertise ?? "Technician",
                null,
                string.Empty,
                string.Empty,
                null,
                "Admin",
                string.Empty,
                false,
                primaryCompany?.BankName ?? string.Empty,
                primaryCompany?.BankAccountName ?? string.Empty,
                primaryCompany?.Iban ?? string.Empty,
                primaryCompany?.SwiftCode ?? string.Empty,
                invoice.Notes,
                invoice.Subtotal,
                invoice.GrandTotal,
                invoice.AmountPaid,
                invoice.BalanceDue,
                itemDtos,
                invoice.CreatedAt,
                new List<InvoicePaymentDto>(),
                invoice.InvoiceType,
                invoice.DiscountAmount,
                invoice.TaxableSubtotal,
                invoice.IsVatApplied,
                invoice.VatRate,
                invoice.VatAmount,
                invoice.FinalizedAt,
                null,
                serviceRequest.ReferenceCode,
                null,
                customer.Phone,
                customer.Email,
                null,
                customer.Company?.Address,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                primaryCompany?.TrnNumber,
                primaryCompany?.TradeLicenseNumber,
                primaryCompany?.Address,
                primaryCompany?.ContactPhone,
                !string.IsNullOrWhiteSpace(primaryCompany?.Iban)
            );

            return Result.Success(new QuickFixResultDto(srDto, invDto));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            var innerMsg = ex.InnerException != null ? $"{ex.Message} -> {ex.InnerException.Message}" : ex.Message;
            return Result.Failure<QuickFixResultDto>(new Error("QuickFix.Failed", $"Transaction failed: {innerMsg}"));
        }
    }
}
