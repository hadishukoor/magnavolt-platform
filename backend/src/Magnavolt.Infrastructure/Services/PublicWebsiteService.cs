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
    private readonly INotificationService _notificationService;
    private readonly IDocumentSequenceService _documentSequenceService;

    public PublicWebsiteService(
        MagnavoltDbContext dbContext,
        INotificationService notificationService,
        IDocumentSequenceService documentSequenceService)
    {
        _dbContext = dbContext;
        _notificationService = notificationService;
        _documentSequenceService = documentSequenceService;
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
            StockStatus = p.StockQuantity > 0 ? "InStock" : "OutOfStock",
            ImageUrl = !string.IsNullOrWhiteSpace(p.ImageUrl) ? p.ImageUrl : "/images/website/parts/generic-technical-part.svg",
            IsFeatured = p.Id <= 4 || p.PartNumber.StartsWith("PRT-ELX") || p.PartNumber.StartsWith("PRT-GRB")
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
            StockStatus = part.StockQuantity > 0 ? "InStock" : "OutOfStock",
            ImageUrl = !string.IsNullOrWhiteSpace(part.ImageUrl) ? part.ImageUrl : "/images/website/parts/generic-technical-part.svg",
            IsFeatured = part.Id <= 4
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
                    Address = !string.IsNullOrWhiteSpace(request.ServiceAddress) ? request.ServiceAddress.Trim() : "UAE Commercial Property",
                    City = !string.IsNullOrWhiteSpace(request.LocationArea) ? request.LocationArea.Trim() : "Dubai",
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

        // 2b. Record Customer Location if address provided
        if (!string.IsNullOrWhiteSpace(request.ServiceAddress))
        {
            var addressClean = request.ServiceAddress.Trim();
            var existingLoc = await _dbContext.CustomerLocations
                .FirstOrDefaultAsync(l => l.CustomerId == customer.Id && l.Address.ToLower() == addressClean.ToLower(), cancellationToken);

            if (existingLoc == null)
            {
                var newLoc = new CustomerLocation
                {
                    CustomerId = customer.Id,
                    LocationName = !string.IsNullOrWhiteSpace(request.LocationName) ? request.LocationName.Trim() : (!string.IsNullOrWhiteSpace(company?.CompanyName) ? company.CompanyName : $"{customer.FirstName} Site"),
                    Address = addressClean,
                    Area = !string.IsNullOrWhiteSpace(request.LocationArea) ? request.LocationArea.Trim() : null,
                    City = !string.IsNullOrWhiteSpace(request.LocationArea) ? request.LocationArea.Trim() : "Dubai",
                    LandmarkNotes = request.LandmarkNotes?.Trim(),
                    MapUrl = request.MapUrl?.Trim(),
                    IsPrimary = true,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                _dbContext.CustomerLocations.Add(newLoc);
                await _dbContext.SaveChangesAsync(cancellationToken);
            }
        }

        // 3. Generate Service Request Reference Code
        var currentYear = DateTime.UtcNow.Year;
        var referenceCode = await _documentSequenceService.GetNextServiceRequestNumberAsync(currentYear, cancellationToken);

        // 4. Determine Priority from Urgency (1 = Routine/Normal, 2 = High, 3 = Emergency)
        var priority = request.Urgency switch
        {
            3 => ServicePriority.Emergency,
            2 => ServicePriority.High,
            _ => ServicePriority.Normal
        };

        var problem = !string.IsNullOrWhiteSpace(request.EquipmentType)
            ? $"[{request.EquipmentType}] {request.ProblemDescription.Trim()}"
            : request.ProblemDescription.Trim();

        var locationArea = !string.IsNullOrWhiteSpace(request.LocationArea) 
            ? request.LocationArea.Trim() 
            : (company?.City ?? "Dubai");

        var serviceAddress = !string.IsNullOrWhiteSpace(request.ServiceAddress) 
            ? request.ServiceAddress.Trim() 
            : (company?.Address ?? "UAE Commercial Property");

        var serviceRequest = new ServiceRequest
        {
            ReferenceCode = referenceCode,
            CustomerId = customer.Id,
            BusinessName = company?.CompanyName ?? $"{request.FirstName} {request.LastName}".Trim(),
            ContactPerson = $"{request.FirstName} {request.LastName}".Trim(),
            CustomerPhone = request.Phone.Trim(),
            WhatsAppNumber = request.Phone.Trim(),
            LocationName = request.LocationName?.Trim(),
            LocationArea = locationArea,
            ServiceAddress = serviceAddress,
            LandmarkNotes = request.LandmarkNotes?.Trim(),
            MapUrl = request.MapUrl?.Trim(),
            EquipmentType = request.EquipmentType,
            Priority = priority,
            Status = ServiceRequestStatus.PendingReview,
            ServiceType = ServiceRequestType.Standard,
            CreationSource = "PublicWebsite",
            PreferredVisitDate = request.PreferredVisitDate,
            ProblemDescription = problem,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.ServiceRequests.Add(serviceRequest);
        await _dbContext.SaveChangesAsync(cancellationToken);

        // 5. Process Optional Attachments with Security Validation
        if (request.Attachments != null && request.Attachments.Count > 0)
        {
            var allowedExtensions = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { ".jpg", ".jpeg", ".png", ".pdf" };
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "App_Data", "Uploads", "ServiceRequests");
            if (!Directory.Exists(uploadsFolder))
            {
                Directory.CreateDirectory(uploadsFolder);
            }

            var attachmentCount = 0;
            foreach (var file in request.Attachments)
            {
                if (attachmentCount >= 3) break; // Max 3 files limit
                if (file.Length == 0 || file.Length > 10 * 1024 * 1024) continue; // Max 10 MB limit

                var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
                if (!allowedExtensions.Contains(ext)) continue; // Extension whitelist

                // Magic Byte Header Validation
                using var stream = file.OpenReadStream();
                var headerBytes = new byte[8];
                var bytesRead = await stream.ReadAsync(headerBytes, 0, headerBytes.Length, cancellationToken);
                stream.Position = 0;

                bool isValidMagicBytes = false;
                if (ext == ".jpg" || ext == ".jpeg")
                {
                    isValidMagicBytes = bytesRead >= 3 && headerBytes[0] == 0xFF && headerBytes[1] == 0xD8 && headerBytes[2] == 0xFF;
                }
                else if (ext == ".png")
                {
                    isValidMagicBytes = bytesRead >= 4 && headerBytes[0] == 0x89 && headerBytes[1] == 0x50 && headerBytes[2] == 0x4E && headerBytes[3] == 0x47;
                }
                else if (ext == ".pdf")
                {
                    isValidMagicBytes = bytesRead >= 4 && headerBytes[0] == 0x25 && headerBytes[1] == 0x50 && headerBytes[2] == 0x44 && headerBytes[3] == 0x46; // %PDF
                }

                if (!isValidMagicBytes) continue;

                // Server GUID Stored Filename
                var storageKey = $"{Guid.NewGuid()}{ext}";
                var physicalPath = Path.Combine(uploadsFolder, storageKey);

                using (var fileStream = new FileStream(physicalPath, FileMode.Create, FileAccess.Write))
                {
                    await stream.CopyToAsync(fileStream, cancellationToken);
                }

                var attachment = new ServiceRequestAttachment
                {
                    ServiceRequestId = serviceRequest.Id,
                    StorageKey = storageKey,
                    OriginalFileName = Path.GetFileName(file.FileName),
                    ContentType = file.ContentType,
                    FileSize = file.Length,
                    CreatedAt = DateTime.UtcNow
                };

                _dbContext.ServiceRequestAttachments.Add(attachment);
                attachmentCount++;
            }

            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        // 6. Add Audit Log
        var auditLog = new AuditLog
        {
            EntityName = "ServiceRequest",
            EntityId = serviceRequest.Id,
            Action = $"Public inquiry submitted by {customer.FirstName} {customer.LastName} ({referenceCode}) with Priority '{priority}'.",
            PerformedByUserId = null,
            CreatedAt = DateTime.UtcNow
        };
        _dbContext.AuditLogs.Add(auditLog);

        await _dbContext.SaveChangesAsync(cancellationToken);

        // 7. Emit Persistent Admin Notification (Non-blocking transaction isolation)
        try
        {
            var siteName = company != null ? company.CompanyName : $"{customer.FirstName} {customer.LastName}";
            var notifMsg = $"{referenceCode} — {siteName}";
            await _notificationService.CreateNotificationForAdminsAsync(
                "NewServiceRequest",
                "NEW SERVICE REQUEST",
                notifMsg,
                "ServiceRequest",
                serviceRequest.Id,
                cancellationToken);
        }
        catch
        {
            // Business transaction isolation: notification failure must never rollback ServiceRequest creation
        }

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
            Address = !string.IsNullOrWhiteSpace(company.Address) ? company.Address : "Musaffah 32, Abu Dhabi, United Arab Emirates",
            City = !string.IsNullOrWhiteSpace(company.City) ? company.City : "Abu Dhabi",
            ContactPhone = !string.IsNullOrWhiteSpace(company.ContactPhone) ? company.ContactPhone : "+971 55 962 0032",
            ContactEmail = !string.IsNullOrWhiteSpace(company.ContactEmail) ? company.ContactEmail : "admin@magnavoltuae.com",
            Website = !string.IsNullOrWhiteSpace(company.Website) ? company.Website : "magnavoltuae.com"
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
