using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Public;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class PublicWebsiteService : IPublicWebsiteService
{
    private readonly MagnavoltDbContext _dbContext;

    public PublicWebsiteService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<IReadOnlyList<PartPublicDto>>> GetPublicPartsCatalogAsync(string? category, string? searchTerm, CancellationToken cancellationToken = default)
    {
        var query = _dbContext.Parts.AsNoTracking().Where(p => p.IsActive);

        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(p => p.Category.ToLower() == category.Trim().ToLower());
        }

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.Trim().ToLower();
            query = query.Where(p =>
                p.PartNumber.ToLower().Contains(term) ||
                p.PartName.ToLower().Contains(term) ||
                (p.Description != null && p.Description.ToLower().Contains(term)));
        }

        var parts = await query.OrderBy(p => p.PartName).ToListAsync(cancellationToken);

        var dtos = parts.Select(p => new PartPublicDto
        {
            Id = p.Id,
            PartNumber = p.PartNumber,
            PartName = p.PartName,
            Category = p.Category,
            Description = p.Description,
            DefaultSellingPriceAed = p.DefaultSellingPrice,
            StockStatus = p.StockQuantity > 0 ? "InStock" : "OutOfStock"
        }).ToList();

        return Result.Success<IReadOnlyList<PartPublicDto>>(dtos);
    }

    public async Task<Result<PartPublicDto>> GetPublicPartByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var part = await _dbContext.Parts
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == id && p.IsActive, cancellationToken);

        if (part == null)
        {
            return Result.Failure<PartPublicDto>(new Error("Part.NotFound", $"Part with ID {id} was not found or is unavailable."));
        }

        return Result.Success(new PartPublicDto
        {
            Id = part.Id,
            PartNumber = part.PartNumber,
            PartName = part.PartName,
            Category = part.Category,
            Description = part.Description,
            DefaultSellingPriceAed = part.DefaultSellingPrice,
            StockStatus = part.StockQuantity > 0 ? "InStock" : "OutOfStock"
        });
    }

    public async Task<Result<ServiceRequestStatusPublicDto>> TrackServiceRequestAsync(string referenceCode, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(referenceCode))
        {
            return Result.Failure<ServiceRequestStatusPublicDto>(new Error("ServiceRequest.InvalidCode", "Reference code is required."));
        }

        var code = referenceCode.Trim().ToUpper();

        var sr = await _dbContext.ServiceRequests
            .AsNoTracking()
            .Include(s => s.Equipment)
            .FirstOrDefaultAsync(s => s.ReferenceCode == code, cancellationToken);

        if (sr == null)
        {
            return Result.Failure<ServiceRequestStatusPublicDto>(new Error("ServiceRequest.NotFound", $"Service ticket with reference code '{code}' was not found."));
        }

        var equipmentSummary = sr.Equipment != null
            ? $"{sr.Equipment.Brand} {sr.Equipment.Model} ({sr.Equipment.SerialNumber})"
            : null;

        return Result.Success(new ServiceRequestStatusPublicDto
        {
            ReferenceCode = sr.ReferenceCode,
            Status = sr.Status.ToString(),
            StatusDescription = GetPublicStatusDescription(sr.Status),
            Priority = sr.Priority.ToString(),
            EquipmentSummary = equipmentSummary,
            PreferredVisitDate = sr.PreferredVisitDate,
            CreatedAt = sr.CreatedAt
        });
    }

    public async Task<Result<PublicInquiryResultDto>> SubmitPublicInquiryAsync(CreatePublicInquiryDto request, CancellationToken cancellationToken = default)
    {
        // 1. Resolve or Create Company if provided
        Company? company = null;
        if (!string.IsNullOrWhiteSpace(request.CompanyName))
        {
            var companyNameClean = request.CompanyName.Trim();
            company = await _dbContext.Companies.FirstOrDefaultAsync(c => c.CompanyName.ToLower() == companyNameClean.ToLower(), cancellationToken);

            if (company == null)
            {
                company = new Company
                {
                    CompanyName = companyNameClean,
                    Address = "UAE Commercial Property",
                    City = "Dubai",
                    CreatedAt = DateTime.UtcNow
                };
                _dbContext.Companies.Add(company);
                await _dbContext.SaveChangesAsync(cancellationToken);
            }
        }

        // 2. Resolve or Create Customer
        var customerEmailClean = request.Email.Trim().ToLower();
        var customer = await _dbContext.Customers.FirstOrDefaultAsync(c => c.Email.ToLower() == customerEmailClean, cancellationToken);

        if (customer == null)
        {
            customer = new Customer
            {
                FirstName = request.FirstName.Trim(),
                LastName = request.LastName.Trim(),
                Email = customerEmailClean,
                Phone = request.Phone.Trim(),
                CompanyId = company?.Id,
                CreatedAt = DateTime.UtcNow
            };
            _dbContext.Customers.Add(customer);
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        // 3. Generate Service Request Reference Code
        var currentYear = DateTime.UtcNow.Year;
        var countThisYear = await _dbContext.ServiceRequests
            .CountAsync(sr => sr.CreatedAt.Year == currentYear, cancellationToken);

        var referenceCode = $"SR-{currentYear}-{(countThisYear + 1):D4}";

        // 4. Create Service Request
        var problem = !string.IsNullOrWhiteSpace(request.EquipmentType)
            ? $"[{request.EquipmentType}] {request.ProblemDescription.Trim()}"
            : request.ProblemDescription.Trim();

        var serviceRequest = new ServiceRequest
        {
            ReferenceCode = referenceCode,
            CustomerId = customer.Id,
            Priority = ServicePriority.Normal,
            Status = ServiceRequestStatus.PendingReview,
            PreferredVisitDate = request.PreferredVisitDate,
            ProblemDescription = problem,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.ServiceRequests.Add(serviceRequest);

        // 5. Add Audit Log
        var auditLog = new AuditLog
        {
            EntityName = "ServiceRequest",
            EntityId = 0,
            Action = $"Public inquiry submitted by {customer.FirstName} {customer.LastName} ({referenceCode}).",
            PerformedByUserId = 1,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(new PublicInquiryResultDto
        {
            ReferenceCode = referenceCode,
            Message = $"Your service request has been submitted successfully. Please save your reference code '{referenceCode}' to track status.",
            CreatedAt = serviceRequest.CreatedAt
        });
    }

    public async Task<Result<CompanyPublicDto>> GetPublicCompanyInfoAsync(CancellationToken cancellationToken = default)
    {
        var company = await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(c => c.Id == 1, cancellationToken)
            ?? await _dbContext.Companies.AsNoTracking().FirstOrDefaultAsync(cancellationToken);

        if (company == null)
        {
            return Result.Success(new CompanyPublicDto());
        }

        return Result.Success(new CompanyPublicDto
        {
            CompanyName = !string.IsNullOrWhiteSpace(company.CompanyName) ? company.CompanyName : "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            Address = !string.IsNullOrWhiteSpace(company.Address) ? company.Address : "P.O. Box 94821, Dubai & Abu Dhabi",
            City = !string.IsNullOrWhiteSpace(company.City) ? company.City : "Dubai",
            TrnNumber = !string.IsNullOrWhiteSpace(company.TrnNumber) ? company.TrnNumber : "100492817200003",
            TradeLicenseNumber = !string.IsNullOrWhiteSpace(company.TradeLicenseNumber) ? company.TradeLicenseNumber : "CN-1092834",
            ContactPhone = !string.IsNullOrWhiteSpace(company.ContactPhone) ? company.ContactPhone : "+971 4 888 9900",
            ContactEmail = !string.IsNullOrWhiteSpace(company.ContactEmail) ? company.ContactEmail : "info@magnavolt.ae",
            Website = !string.IsNullOrWhiteSpace(company.Website) ? company.Website : "www.magnavolt.ae",
            BankName = !string.IsNullOrWhiteSpace(company.BankName) ? company.BankName : "Commercial Bank of Dubai (CBD) / First Abu Dhabi Bank (FAB)",
            BankAccountName = !string.IsNullOrWhiteSpace(company.BankAccountName) ? company.BankAccountName : "MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C",
            Iban = !string.IsNullOrWhiteSpace(company.Iban) ? company.Iban : "AE48 0260 0000 1234 5678 901",
            SwiftCode = !string.IsNullOrWhiteSpace(company.SwiftCode) ? company.SwiftCode : "CBDUAE2X",
            DefaultPaymentTerms = !string.IsNullOrWhiteSpace(company.DefaultPaymentTerms) ? company.DefaultPaymentTerms : "Net 30 Days",
            DefaultWarrantyDuration = company.DefaultWarrantyDuration > 0 ? company.DefaultWarrantyDuration : 90,
            DefaultWarrantyUnit = !string.IsNullOrWhiteSpace(company.DefaultWarrantyUnit) ? company.DefaultWarrantyUnit : "Days",
            DefaultWarrantyDescription = !string.IsNullOrWhiteSpace(company.DefaultWarrantyDescription) ? company.DefaultWarrantyDescription : "Commercial warranty on OEM spare parts & workmanship",
            DefaultFooterText = !string.IsNullOrWhiteSpace(company.DefaultFooterText) ? company.DefaultFooterText : "MAGNAVOLT Technical Services L.L.C - S.P.C  |  Official Commercial Document  |  P.O. Box 94821, Dubai, UAE"
        });
    }

    private static string GetPublicStatusDescription(ServiceRequestStatus status)
    {
        return status switch
        {
            ServiceRequestStatus.PendingReview => "Your service request has been received and is being reviewed by our technical dispatch team.",
            ServiceRequestStatus.InspectionRequired => "A technician has been dispatched to perform on-site diagnosis.",
            ServiceRequestStatus.Quoted => "On-site inspection is complete. A commercial quotation has been issued.",
            ServiceRequestStatus.InProgress => "Technicians are currently carrying out maintenance and repair work.",
            ServiceRequestStatus.OnHold => "Service request is temporarily on hold pending parts or customer action.",
            ServiceRequestStatus.Completed => "Service completed successfully. Equipment tested and operational.",
            _ => "Service request is processing."
        };
    }
}
