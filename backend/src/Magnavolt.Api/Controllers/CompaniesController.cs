using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Companies;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireTechnicianOrAdmin")]
public class CompaniesController : ControllerBase
{
    private readonly IClientCompanyService _clientCompanyService;

    public CompaniesController(IClientCompanyService clientCompanyService)
    {
        _clientCompanyService = clientCompanyService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] string? filter, CancellationToken cancellationToken)
    {
        var result = await _clientCompanyService.GetAllAsync(search, filter, cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        var result = await _clientCompanyService.GetByIdAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("{id:long}/profile")]
    public async Task<IActionResult> GetProfile(long id, CancellationToken cancellationToken)
    {
        var result = await _clientCompanyService.GetProfileAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPost]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Create([FromBody] CreateClientCompanyDto dto, CancellationToken cancellationToken)
    {
        var result = await _clientCompanyService.CreateAsync(dto, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpPut("{id:long}")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Update(long id, [FromBody] UpdateClientCompanyDto dto, CancellationToken cancellationToken)
    {
        var result = await _clientCompanyService.UpdateAsync(id, dto, cancellationToken);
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
        var result = await _clientCompanyService.DeleteAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return NoContent();
    }
}
