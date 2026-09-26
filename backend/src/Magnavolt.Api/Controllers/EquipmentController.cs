using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Equipment;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireTechnicianOrAdmin")]
public class EquipmentController : ControllerBase
{
    private readonly IEquipmentService _equipmentService;

    public EquipmentController(IEquipmentService equipmentService)
    {
        _equipmentService = equipmentService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] long? companyId, CancellationToken cancellationToken)
    {
        var result = await _equipmentService.GetAllAsync(search, companyId, cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        var result = await _equipmentService.GetByIdAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("{id:long}/history")]
    public async Task<IActionResult> GetHistory(long id, CancellationToken cancellationToken)
    {
        var result = await _equipmentService.GetHistoryAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPost]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Create([FromBody] CreateEquipmentDto dto, CancellationToken cancellationToken)
    {
        var result = await _equipmentService.CreateAsync(dto, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpPut("{id:long}")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Update(long id, [FromBody] UpdateEquipmentDto dto, CancellationToken cancellationToken)
    {
        var result = await _equipmentService.UpdateAsync(id, dto, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpDelete("{id:long}")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Delete(long id, CancellationToken cancellationToken)
    {
        var result = await _equipmentService.DeleteAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return NoContent();
    }
}
