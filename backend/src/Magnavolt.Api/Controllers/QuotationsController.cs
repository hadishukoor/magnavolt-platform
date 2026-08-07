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
    private readonly IPdfService _pdfService;

    public QuotationsController(IQuotationService quotationService, IPdfService pdfService)
    {
        _quotationService = quotationService;
        _pdfService = pdfService;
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

    [HttpGet("{id:long}/pdf")]
    public async Task<IActionResult> GetPdf(long id, CancellationToken cancellationToken)
    {
        var pdfResult = await _pdfService.GenerateQuotationPdfAsync(id, cancellationToken);
        if (pdfResult.IsFailure)
        {
            return NotFound(new { message = pdfResult.Error.Message });
        }

        var quotationResult = await _quotationService.GetByIdAsync(id, cancellationToken);
        var fileName = quotationResult.IsSuccess
            ? $"Quotation-{quotationResult.Value.QuotationNumber}.pdf"
            : $"Quotation-{id}.pdf";

        return File(pdfResult.Value, "application/pdf", fileName);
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
