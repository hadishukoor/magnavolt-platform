using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Staff;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireAdmin")]
public class StaffController : ControllerBase
{
    private readonly IStaffService _staffService;

    public StaffController(IStaffService staffService)
    {
        _staffService = staffService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool includeInactive = false, CancellationToken cancellationToken = default)
    {
        var result = await _staffService.GetAllAsync(includeInactive, cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken = default)
    {
        var result = await _staffService.GetByIdAsync(id, cancellationToken);
        if (!result.IsSuccess)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateStaffMemberDto request, CancellationToken cancellationToken = default)
    {
        var result = await _staffService.CreateAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] UpdateStaffMemberDto request, CancellationToken cancellationToken = default)
    {
        var result = await _staffService.UpdateAsync(id, request, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/deactivate")]
    public async Task<IActionResult> Deactivate(long id, CancellationToken cancellationToken = default)
    {
        var result = await _staffService.DeactivateAsync(id, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return NoContent();
    }

    [HttpPost("{id:long}/reactivate")]
    public async Task<IActionResult> Reactivate(long id, CancellationToken cancellationToken = default)
    {
        var result = await _staffService.ReactivateAsync(id, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return NoContent();
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id, [FromQuery] bool permanent = false, CancellationToken cancellationToken = default)
    {
        var result = permanent
            ? await _staffService.PermanentDeleteAsync(id, cancellationToken)
            : await _staffService.DeactivateAsync(id, cancellationToken);

        if (!result.IsSuccess)
        {
            if (result.Error.Code == "Staff.NotFound")
            {
                return NotFound(new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return NoContent();
    }

    [HttpDelete("{id:long}/permanent")]
    public async Task<IActionResult> PermanentDelete(long id, CancellationToken cancellationToken = default)
    {
        var result = await _staffService.PermanentDeleteAsync(id, cancellationToken);
        if (!result.IsSuccess)
        {
            if (result.Error.Code == "Staff.NotFound")
            {
                return NotFound(new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return NoContent();
    }

    [HttpGet("{id:long}/lifecycle")]
    public async Task<IActionResult> GetLifecycleStatus(long id, CancellationToken cancellationToken = default)
    {
        var result = await _staffService.GetLifecycleStatusAsync(id, cancellationToken);
        if (!result.IsSuccess)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/revoke-sessions")]
    public async Task<IActionResult> RevokeSessions(long id, CancellationToken cancellationToken = default)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var result = await _staffService.RevokeStaffSessionsAsync(id, ipAddress, cancellationToken);
        if (!result.IsSuccess)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(new { message = "All active sessions for this staff member have been revoked." });
    }
}
