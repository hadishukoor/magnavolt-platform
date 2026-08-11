using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.ServiceRequests;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ServiceRequestsController : ControllerBase
{
    private readonly IServiceRequestService _serviceRequestService;

    public ServiceRequestsController(IServiceRequestService serviceRequestService)
    {
        _serviceRequestService = serviceRequestService;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateServiceRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.CreateAsync(request, cancellationToken);

        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }

        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.GetAllAsync(cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.GetByIdAsync(id, cancellationToken);

        if (result.IsFailure)
        {
            return NotFound(new { message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPatch("{id:long}/status")]
    public async Task<IActionResult> UpdateStatus(long id, [FromBody] UpdateServiceRequestStatusDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.UpdateStatusAsync(id, request, cancellationToken);

        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPatch("{id:long}/assign-staff")]
    public async Task<IActionResult> AssignStaff(long id, [FromBody] AssignStaffDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.AssignStaffAsync(id, request, cancellationToken);

        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPost("{id:long}/diagnosis")]
    public async Task<IActionResult> RecordDiagnosis(long id, [FromBody] RecordDiagnosisDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.RecordDiagnosisAsync(id, request, cancellationToken);

        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPost("{id:long}/complete")]
    public async Task<IActionResult> Complete(long id, [FromBody] CompleteServiceRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _serviceRequestService.CompleteAsync(id, request, cancellationToken);

        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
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

        var uploadsFolder = System.IO.Path.Combine(System.IO.Directory.GetCurrentDirectory(), "App_Data", "Uploads", "ServiceRequests");
        var physicalPath = System.IO.Path.Combine(uploadsFolder, attachment.StorageKey);

        if (!System.IO.File.Exists(physicalPath))
        {
            return NotFound(new { message = "Physical attachment file is missing." });
        }

        var fileBytes = await System.IO.File.ReadAllBytesAsync(physicalPath, cancellationToken);
        var contentType = !string.IsNullOrWhiteSpace(attachment.ContentType) ? attachment.ContentType : "application/octet-stream";
        return File(fileBytes, contentType, attachment.OriginalFileName);
    }
}
