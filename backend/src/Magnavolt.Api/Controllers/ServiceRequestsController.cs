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
}
