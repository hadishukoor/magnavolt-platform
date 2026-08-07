using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Invoices;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InvoicesController : ControllerBase
{
    private readonly IInvoiceService _invoiceService;
    private readonly IPdfService _pdfService;

    public InvoicesController(IInvoiceService invoiceService, IPdfService pdfService)
    {
        _invoiceService = invoiceService;
        _pdfService = pdfService;
    }

    [HttpPost]
    public async Task<IActionResult> CreateFromQuotation([FromBody] CreateInvoiceDto request, CancellationToken cancellationToken)
    {
        var result = await _invoiceService.CreateFromQuotationAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        var result = await _invoiceService.GetByIdAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpGet("{id:long}/pdf")]
    public async Task<IActionResult> GetPdf(long id, CancellationToken cancellationToken)
    {
        var pdfResult = await _pdfService.GenerateInvoicePdfAsync(id, cancellationToken);
        if (pdfResult.IsFailure)
        {
            return NotFound(new { error = pdfResult.Error.Code, message = pdfResult.Error.Message });
        }

        var invoiceResult = await _invoiceService.GetByIdAsync(id, cancellationToken);
        var fileName = invoiceResult.IsSuccess
            ? $"Invoice-{invoiceResult.Value.InvoiceNumber}.pdf"
            : $"Invoice-{id}.pdf";

        return File(pdfResult.Value, "application/pdf", fileName);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var result = await _invoiceService.GetAllAsync(cancellationToken);
        return Ok(result.Value);
    }

    [HttpPatch("{id:long}/status")]
    public async Task<IActionResult> UpdateStatus(long id, [FromBody] UpdateInvoiceStatusDto request, CancellationToken cancellationToken)
    {
        var result = await _invoiceService.UpdateStatusAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }
}
