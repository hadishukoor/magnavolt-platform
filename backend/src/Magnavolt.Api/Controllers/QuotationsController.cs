using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Quotations;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class QuotationsController : ControllerBase
{
    private readonly IQuotationService _quotationService;

    public QuotationsController(IQuotationService quotationService)
    {
        _quotationService = quotationService;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateQuotationDto request, CancellationToken cancellationToken)
    {
        var result = await _quotationService.CreateAsync(request, cancellationToken);

        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }

        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var result = await _quotationService.GetAllAsync(cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        var result = await _quotationService.GetByIdAsync(id, cancellationToken);

        if (result.IsFailure)
        {
            return NotFound(new { message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPatch("{id:long}/status")]
    public async Task<IActionResult> UpdateStatus(long id, [FromBody] UpdateQuotationStatusDto request, CancellationToken cancellationToken)
    {
        var result = await _quotationService.UpdateStatusAsync(id, request, cancellationToken);

        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPost("{id:long}/revise")]
    public async Task<IActionResult> Revise(long id, [FromBody] CreateQuotationDto request, CancellationToken cancellationToken)
    {
        var result = await _quotationService.ReviseAsync(id, request, cancellationToken);

        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }

        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }
}
