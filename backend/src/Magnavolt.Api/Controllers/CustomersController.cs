using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Customers;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireTechnicianOrAdmin")]
public class CustomersController : ControllerBase
{
    private readonly ICustomerService _customerService;

    public CustomersController(ICustomerService customerService)
    {
        _customerService = customerService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search, CancellationToken cancellationToken)
    {
        var result = await _customerService.SearchClientsAsync(search, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string? q, CancellationToken cancellationToken)
    {
        var result = await _customerService.SearchClientsAsync(q, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        var result = await _customerService.GetByIdAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPost]
    public async Task<IActionResult> QuickCreate([FromBody] QuickCreateCustomerDto dto, CancellationToken cancellationToken)
    {
        var result = await _customerService.QuickCreateAsync(dto, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpGet("{id:long}/locations")]
    public async Task<IActionResult> GetLocations(long id, CancellationToken cancellationToken)
    {
        var result = await _customerService.GetLocationsAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/locations")]
    public async Task<IActionResult> AddLocation(long id, [FromBody] CreateCustomerLocationDto dto, CancellationToken cancellationToken)
    {
        var result = await _customerService.AddLocationAsync(id, dto, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPut("{id:long}")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Update(long id, [FromBody] UpdateCustomerDto dto, CancellationToken cancellationToken)
    {
        var result = await _customerService.UpdateAsync(id, dto, cancellationToken);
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
        var result = await _customerService.DeleteAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return NoContent();
    }
}
