using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Quotations;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class QuotationService : IQuotationService
{
    private readonly MagnavoltDbContext _dbContext;

    public QuotationService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<QuotationDto>> CreateAsync(CreateQuotationDto request, CancellationToken cancellationToken = default)
    {
        var validationResult = ValidateCreateRequest(request);
        if (validationResult.IsFailure)
        {
            return Result.Failure<QuotationDto>(validationResult.Error);
        }

        var serviceRequest = await _dbContext.ServiceRequests
            .Include(sr => sr.Customer)
                .ThenInclude(c => c.Company)
            .Include(sr => sr.AssignedStaffMember)
            .FirstOrDefaultAsync(sr => sr.Id == request.ServiceRequestId, cancellationToken);

        if (serviceRequest is null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.ServiceRequestNotFound", $"Service Request with ID {request.ServiceRequestId} was not found."));
        }

        if (serviceRequest.Status == ServiceRequestStatus.Completed)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidServiceRequestStatus", "Quotations cannot be generated for completed service requests."));
        }

        var currentYear = DateTime.UtcNow.Year;
        var countThisYear = await _dbContext.Quotations
            .CountAsync(q => q.CreatedAt.Year == currentYear && q.ParentQuotationId == null, cancellationToken);

        var quotationNumber = $"QT-{currentYear}-{(countThisYear + 1):D4}";
        var validityDays = request.ValidityDays > 0 ? request.ValidityDays : 30;

        var (grossSubtotal, items) = ProcessItems(request.Items);

        if (request.DiscountAmountAed > grossSubtotal)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidDiscount", "Discount amount cannot exceed the total items subtotal."));
        }

        var grandTotal = grossSubtotal - request.DiscountAmountAed;

        var quotation = new Quotation
        {
            QuotationNumber = quotationNumber,
            ParentQuotationId = null,
            ServiceRequestId = serviceRequest.Id,
            Subtotal = grossSubtotal,
            GrandTotal = grandTotal,
            CurrencyCode = "AED",
            Status = QuotationStatus.Draft,
            PaymentTerms = "Net 30 Days",
            WarrantyDuration = 90,
            WarrantyUnit = "Days",
            WarrantyDescription = "Commercial warranty on OEM spare parts & workmanship",
            ScopeSummary = serviceRequest.ProblemDescription,
            Items = items,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.Quotations.Add(quotation);

        if (serviceRequest.Status == ServiceRequestStatus.PendingReview || serviceRequest.Status == ServiceRequestStatus.InspectionRequired)
        {
            serviceRequest.Status = ServiceRequestStatus.Quoted;
            serviceRequest.UpdatedAt = DateTime.UtcNow;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(quotation, serviceRequest, serviceRequest.Customer, serviceRequest.Customer.Company, validityDays, request.DiscountAmountAed, request.Notes, revisionNumber: 0));
    }

    public async Task<Result<QuotationDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var quotation = await _dbContext.Quotations
            .AsNoTracking()
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(q => q.PreparedByStaff)
            .Include(q => q.ReviewedByStaff)
            .Include(q => q.ApprovedByStaff)
            .Include(q => q.Items)
            .FirstOrDefaultAsync(q => q.Id == id, cancellationToken);

        if (quotation is null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.NotFound", $"Quotation with ID {id} was not found."));
        }

        var revisionNumber = CalculateRevisionNumber(quotation);
        var discountAmount = CalculateDiscount(quotation);

        return Result.Success(MapToDto(quotation, quotation.ServiceRequest, quotation.ServiceRequest.Customer, quotation.ServiceRequest.Customer.Company, validityDays: 30, discountAmount, notes: quotation.Notes, revisionNumber));
    }

    public async Task<Result<IReadOnlyList<QuotationDto>>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var quotations = await _dbContext.Quotations
            .AsNoTracking()
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(q => q.PreparedByStaff)
            .Include(q => q.ReviewedByStaff)
            .Include(q => q.ApprovedByStaff)
            .Include(q => q.Items)
            .OrderByDescending(q => q.CreatedAt)
            .ToListAsync(cancellationToken);

        var dtos = quotations.Select(q =>
        {
            var revNum = CalculateRevisionNumber(q);
            var discount = CalculateDiscount(q);
            return MapToDto(q, q.ServiceRequest, q.ServiceRequest.Customer, q.ServiceRequest.Customer.Company, validityDays: 30, discount, notes: q.Notes, revNum);
        }).ToList();

        return Result.Success<IReadOnlyList<QuotationDto>>(dtos);
    }

    public async Task<Result<QuotationDto>> UpdateStatusAsync(long id, UpdateQuotationStatusDto request, CancellationToken cancellationToken = default)
    {
        var quotation = await _dbContext.Quotations
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(q => q.PreparedByStaff)
            .Include(q => q.ReviewedByStaff)
            .Include(q => q.ApprovedByStaff)
            .Include(q => q.Items)
            .FirstOrDefaultAsync(q => q.Id == id, cancellationToken);

        if (quotation is null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.NotFound", $"Quotation with ID {id} was not found."));
        }

        var isInvoiced = await _dbContext.Invoices.AnyAsync(i => i.QuotationId == quotation.Id, cancellationToken);
        if (isInvoiced)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.Locked", "This quotation has already been invoiced and is permanently locked."));
        }

        quotation.Status = request.Status;
        quotation.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);

        var revNum = CalculateRevisionNumber(quotation);
        var discount = CalculateDiscount(quotation);

        return Result.Success(MapToDto(quotation, quotation.ServiceRequest, quotation.ServiceRequest.Customer, quotation.ServiceRequest.Customer.Company, validityDays: 30, discount, notes: quotation.Notes, revNum));
    }

    public async Task<Result<QuotationDto>> ReviseAsync(long id, CreateQuotationDto request, CancellationToken cancellationToken = default)
    {
        var originalQuotation = await _dbContext.Quotations
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.Customer)
                    .ThenInclude(c => c.Company)
            .Include(q => q.ServiceRequest)
                .ThenInclude(sr => sr.AssignedStaffMember)
            .Include(q => q.PreparedByStaff)
            .Include(q => q.ReviewedByStaff)
            .Include(q => q.ApprovedByStaff)
            .FirstOrDefaultAsync(q => q.Id == id, cancellationToken);

        if (originalQuotation is null)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.NotFound", $"Quotation with ID {id} was not found."));
        }

        var isInvoiced = await _dbContext.Invoices.AnyAsync(i => i.QuotationId == originalQuotation.Id, cancellationToken);
        if (isInvoiced)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.Locked", "This quotation has already been invoiced and is permanently locked."));
        }

        var rootId = originalQuotation.ParentQuotationId ?? originalQuotation.Id;
        var hasNewerRevision = await _dbContext.Quotations
            .AnyAsync(q => (q.ParentQuotationId == rootId || q.ParentQuotationId == originalQuotation.Id) && q.Id > originalQuotation.Id, cancellationToken);

        if (hasNewerRevision || originalQuotation.Status == QuotationStatus.Revised)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.NotLatestRevision", "Only the latest revision in a quotation chain can be revised."));
        }

        var validationResult = ValidateCreateRequest(request);
        if (validationResult.IsFailure)
        {
            return Result.Failure<QuotationDto>(validationResult.Error);
        }

        var (grossSubtotal, items) = ProcessItems(request.Items);
        if (request.DiscountAmountAed > grossSubtotal)
        {
            return Result.Failure<QuotationDto>(new Error("Quotation.InvalidDiscount", "Discount amount cannot exceed items subtotal."));
        }

        var currentRevisionNumber = CalculateRevisionNumber(originalQuotation);
        var nextRevisionNumber = currentRevisionNumber + 1;
        var baseNumber = originalQuotation.QuotationNumber.Split("-R")[0];
        var revisionQuotationNumber = $"{baseNumber}-R{nextRevisionNumber}";
        var validityDays = request.ValidityDays > 0 ? request.ValidityDays : 30;

        var grandTotal = grossSubtotal - request.DiscountAmountAed;

        originalQuotation.Status = QuotationStatus.Revised;
        originalQuotation.UpdatedAt = DateTime.UtcNow;

        var revisedQuotation = new Quotation
        {
            QuotationNumber = revisionQuotationNumber,
            ParentQuotationId = originalQuotation.Id,
            ServiceRequestId = originalQuotation.ServiceRequestId,
            Subtotal = grossSubtotal,
            GrandTotal = grandTotal,
            CurrencyCode = "AED",
            Status = QuotationStatus.Draft,
            PaymentTerms = originalQuotation.PaymentTerms,
            WarrantyDuration = originalQuotation.WarrantyDuration,
            WarrantyUnit = originalQuotation.WarrantyUnit,
            WarrantyDescription = originalQuotation.WarrantyDescription,
            ScopeSummary = originalQuotation.ScopeSummary,
            PreparedByStaffId = originalQuotation.PreparedByStaffId,
            ReviewedByStaffId = originalQuotation.ReviewedByStaffId,
            ApprovedByStaffId = originalQuotation.ApprovedByStaffId,
            Items = items,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.Quotations.Add(revisedQuotation);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(revisedQuotation, originalQuotation.ServiceRequest, originalQuotation.ServiceRequest.Customer, originalQuotation.ServiceRequest.Customer.Company, validityDays, request.DiscountAmountAed, request.Notes, nextRevisionNumber));
    }

    private static Result ValidateCreateRequest(CreateQuotationDto request)
    {
        if (request.Items is null || request.Items.Count == 0)
        {
            return Result.Failure(new Error("Quotation.EmptyItems", "Quotation must contain at least one line item."));
        }

        foreach (var item in request.Items)
        {
            if (string.IsNullOrWhiteSpace(item.ItemDescription))
            {
                return Result.Failure(new Error("Quotation.InvalidItemDescription", "Item description is required."));
            }

            if (item.Quantity <= 0)
            {
                return Result.Failure(new Error("Quotation.InvalidQuantity", "Item quantity must be greater than zero."));
            }

            if (item.UnitPriceAed < 0)
            {
                return Result.Failure(new Error("Quotation.InvalidUnitPrice", "Unit price cannot be negative."));
            }
        }

        return Result.Success();
    }

    private static (decimal GrossSubtotal, List<QuotationItem>) ProcessItems(IReadOnlyList<CreateQuotationItemDto> itemDtos)
    {
        decimal grossSubtotal = 0m;
        var items = new List<QuotationItem>();

        foreach (var dto in itemDtos)
        {
            var totalPrice = dto.Quantity * dto.UnitPriceAed;
            grossSubtotal += totalPrice;

            items.Add(new QuotationItem
            {
                PartId = dto.PartId,
                ItemDescription = dto.ItemDescription,
                Quantity = dto.Quantity,
                UnitPrice = dto.UnitPriceAed,
                TotalPrice = totalPrice
            });
        }

        return (grossSubtotal, items);
    }

    private static int CalculateRevisionNumber(Quotation q)
    {
        if (q.QuotationNumber.Contains("-R"))
        {
            var parts = q.QuotationNumber.Split("-R");
            if (parts.Length > 1 && int.TryParse(parts[1], out var rNum))
            {
                return rNum;
            }
        }
        return 0;
    }

    private static decimal CalculateDiscount(Quotation q)
    {
        var itemsSum = q.Items?.Sum(i => i.TotalPrice) ?? 0m;
        var discount = itemsSum - q.GrandTotal;
        return discount > 0 ? discount : 0m;
    }

    private static QuotationDto MapToDto(Quotation q, ServiceRequest sr, Customer customer, Company? company, int validityDays, decimal discountAmount, string? notes, int revisionNumber)
    {
        var customerName = $"{customer.FirstName} {customer.LastName}";
        var companyName = company?.CompanyName;

        var leadEng = sr.AssignedStaffMember?.StaffName ?? "Senior Engineering Specialist";

        var preparedName = q.PreparedByStaff?.StaffName ?? "Service Administration";
        var preparedRole = q.PreparedByStaff?.Expertise ?? "Service Administrator";
        var reviewedName = q.ReviewedByStaff?.StaffName ?? "Lead Operations Engineer";
        var reviewedRole = q.ReviewedByStaff?.Expertise ?? "Operations Engineer";
        var approvedName = q.ApprovedByStaff?.StaffName ?? "General Management";
        var approvedRole = q.ApprovedByStaff?.Expertise ?? "General Manager";

        var itemDtos = q.Items?.Select(i => new QuotationItemDto(
            i.Id,
            i.PartId,
            i.ItemDescription,
            i.Quantity,
            i.UnitPrice,
            i.TotalPrice
        )).ToList() ?? new List<QuotationItemDto>();

        return new QuotationDto(
            q.Id,
            q.QuotationNumber,
            revisionNumber,
            q.ParentQuotationId,
            q.ServiceRequestId,
            sr.CustomerId,
            customerName,
            customer.CompanyId,
            companyName,
            q.Subtotal,
            discountAmount,
            q.GrandTotal,
            q.Status,
            q.CreatedAt.AddDays(validityDays),
            q.PaymentTerms ?? "Net 30 Days",
            q.WarrantyDuration > 0 ? q.WarrantyDuration : 90,
            q.WarrantyUnit ?? "Days",
            q.WarrantyDescription ?? "Commercial warranty on OEM spare parts & workmanship",
            q.ScopeSummary ?? sr.ProblemDescription,
            leadEng,
            q.PreparedByStaffId,
            preparedName,
            preparedRole,
            q.ReviewedByStaffId,
            reviewedName,
            reviewedRole,
            q.ApprovedByStaffId,
            approvedName,
            approvedRole,
            notes ?? q.Notes,
            itemDtos,
            q.CreatedAt,
            q.UpdatedAt
        );
    }
}
