using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.ServiceRequests;
using Magnavolt.Core.Entities;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/servicerequests")]
[Route("api/service-requests")]
[Authorize]
public class ServiceRequestsController : ControllerBase
{
    private readonly IServiceRequestService _serviceRequestService;

    public ServiceRequestsController(IServiceRequestService serviceRequestService)
    {
        _serviceRequestService = serviceRequestService;
    }

    private IActionResult HandleErrorResult(Error error)
    {
        if (error.Code == "Auth.Forbidden" || error.Code == "Access.Forbidden")
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { error = error.Code, message = error.Message });
        }
        if (error.Code == "ServiceRequest.NotFound" || error.Code == "ServiceRequest.StaffNotFound" || error.Code == "ServiceRequest.CustomerNotFound" || error.Code == "ServiceRequest.EquipmentNotFound")
        {
            return NotFound(new { error = error.Code, message = error.Message });
        }
        if (error.Code == "ServiceRequest.NotStarted" || error.Code == "ServiceRequest.DiagnosisRequired" || error.Code == "ServiceRequest.InvalidStatusTransition" || error.Code == "ServiceRequest.AlreadyCompleted" || error.Code == "ServiceRequest.LockedForEditing" || error.Code == "ServiceRequest.CannotDeleteWithQuotation" || error.Code == "ServiceRequest.CannotDeleteWithInvoice")
        {
            return StatusCode(StatusCodes.Status409Conflict, new { error = error.Code, message = error.Message });
        }
        return BadRequest(new { error = error.Code, message = error.Message });
    }

    [HttpPut("{id:long}")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Update(long id, [FromBody] UpdateServiceRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.UpdateAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpDelete("{id:long}")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Delete(long id, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.DeleteAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return NoContent();
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateServiceRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.CreateAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.GetAllAsync(cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.GetByIdAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpPatch("{id:long}/status")]
    public async Task<IActionResult> UpdateStatus(long id, [FromBody] UpdateServiceRequestStatusDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.UpdateStatusAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpPatch("{id:long}/location")]
    [HttpPut("{id:long}/location")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> UpdateLocation(long id, [FromBody] UpdateServiceRequestLocationDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.UpdateLocationAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/admin-override")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> AdminOverride(long id, [FromBody] AdminOverrideRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.AdminOverrideAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpPatch("{id:long}/assign-staff")]
    [HttpPost("{id:long}/assign-staff")]
    [HttpPost("{id:long}/assign")]
    [HttpPut("{id:long}/assign")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> AssignStaff(long id, [FromBody] AssignStaffDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.AssignStaffAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/start-work")]
    public async Task<IActionResult> StartWork(long id, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.StartWorkAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/finish-work")]
    public async Task<IActionResult> FinishWork(long id, [FromBody] CompleteServiceRequestDto? request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.FinishWorkAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/diagnosis")]
    public async Task<IActionResult> RecordDiagnosis(long id, [FromBody] RecordDiagnosisDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.RecordDiagnosisAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/complete-and-invoice")]
    public async Task<IActionResult> CompleteAndInvoice(long id, [FromBody] CompleteAndInvoiceServiceRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.CompleteAndInvoiceAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/complete-as-quickfix")]
    public async Task<IActionResult> CompleteAsQuickFix(long id, [FromBody] CompleteAsQuickFixDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.CompleteAsQuickFixAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/complete")]
    public async Task<IActionResult> Complete(long id, [FromBody] CompleteServiceRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.CompleteAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpGet("{id:long}/activity")]
    [HttpGet("{id:long}/activities")]
    [HttpGet("{id:long}/history")]
    public async Task<IActionResult> GetActivities(long id, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.GetActivitiesAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpGet("{id:long}/attachments/{attachmentId:long}")]
    public async Task<IActionResult> GetAttachment(long id, long attachmentId, [FromServices] Magnavolt.Infrastructure.Data.MagnavoltDbContext dbContext, CancellationToken cancellationToken)
    {
        var attachment = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.FirstOrDefaultAsync(
            dbContext.ServiceRequestAttachments, 
            a => a.Id == attachmentId && a.ServiceRequestId == id, 
            cancellationToken);

        if (attachment is null)
        {
            return NotFound(new { message = "Attachment not found." });
        }

        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "Uploads", "ServiceRequests");
        var filePath = Path.Combine(uploadsFolder, attachment.StorageKey);

        if (!System.IO.File.Exists(filePath))
        {
            return NotFound(new { message = "Attachment file not found on server disk." });
        }

        var memory = new MemoryStream();
        using (var stream = new FileStream(filePath, FileMode.Open, FileAccess.Read))
        {
            await stream.CopyToAsync(memory, cancellationToken);
        }
        memory.Position = 0;

        return File(memory, attachment.ContentType, attachment.OriginalFileName);
    }

    private static readonly HashSet<string> AllowedAttachmentExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".pdf", ".jpg", ".jpeg", ".png", ".webp", ".docx"
    };

    private static readonly HashSet<string> AllowedAttachmentMimeTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/msword",
        "application/octet-stream"
    };

    [HttpPost("{id:long}/attachments")]
    public async Task<IActionResult> UploadAttachment(long id, [FromForm] IFormFile file, [FromServices] Magnavolt.Infrastructure.Data.MagnavoltDbContext dbContext, CancellationToken cancellationToken)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { message = "No file provided." });
        }

        if (file.Length > 10 * 1024 * 1024)
        {
            return BadRequest(new { message = "File size exceeds the maximum allowed limit of 10 MB." });
        }

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (string.IsNullOrEmpty(extension) || !AllowedAttachmentExtensions.Contains(extension))
        {
            return BadRequest(new { message = "Invalid file type. Allowed formats: PDF, JPG, JPEG, PNG, WEBP, DOCX." });
        }

        if (!string.IsNullOrEmpty(file.ContentType) && !AllowedAttachmentMimeTypes.Contains(file.ContentType))
        {
            return BadRequest(new { message = "Invalid file MIME content type." });
        }

        var sr = await dbContext.ServiceRequests.FindAsync(new object[] { id }, cancellationToken);
        if (sr is null)
        {
            return NotFound(new { message = "Service request not found." });
        }

        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "Uploads", "ServiceRequests");
        Directory.CreateDirectory(uploadsFolder);

        var storageKey = $"{Guid.NewGuid()}{extension}";
        var filePath = Path.Combine(uploadsFolder, storageKey);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream, cancellationToken);
        }

        var attachment = new ServiceRequestAttachment
        {
            ServiceRequestId = id,
            OriginalFileName = file.FileName,
            StorageKey = storageKey,
            ContentType = file.ContentType,
            FileSize = file.Length,
            CreatedAt = DateTime.UtcNow
        };

        dbContext.ServiceRequestAttachments.Add(attachment);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new ServiceRequestAttachmentDto(
            attachment.Id,
            attachment.OriginalFileName,
            attachment.ContentType,
            attachment.FileSize,
            attachment.CreatedAt
        ));
    }

    [HttpPost("{id:long}/save-as-customer")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> SaveAsCustomer(long id, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.SaveAsCustomerAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpGet("{id:long}/parts")]
    public async Task<IActionResult> GetParts(long id, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.GetPartsAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/parts")]
    public async Task<IActionResult> AddPart(long id, [FromBody] AddServiceRequestPartDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.AddPartAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return StatusCode(StatusCodes.Status201Created, result.Value);
    }

    [HttpPut("{id:long}/parts/{partItemId:long}")]
    [HttpPatch("{id:long}/parts/{partItemId:long}")]
    public async Task<IActionResult> UpdatePart(long id, long partItemId, [FromBody] UpdateServiceRequestPartDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.UpdatePartAsync(id, partItemId, request, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return Ok(result.Value);
    }

    [HttpDelete("{id:long}/parts/{partItemId:long}")]
    public async Task<IActionResult> RemovePart(long id, long partItemId, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.RemovePartAsync(id, partItemId, cancellationToken);
        if (result.IsFailure)
        {
            return HandleErrorResult(result.Error);
        }
        return NoContent();
    }
}
