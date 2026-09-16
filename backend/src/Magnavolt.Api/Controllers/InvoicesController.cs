using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Invoices;
using Magnavolt.Application.Notifications;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireTechnicianOrAdmin")]
public class InvoicesController : ControllerBase
{
    private readonly IInvoiceService _invoiceService;
    private readonly IPdfService _pdfService;
    private readonly IEmailService _emailService;
    private readonly IWhatsAppUrlService _whatsAppUrlService;

    public InvoicesController(
        IInvoiceService invoiceService,
        IPdfService pdfService,
        IEmailService emailService,
        IWhatsAppUrlService whatsAppUrlService)
    {
        _invoiceService = invoiceService;
        _pdfService = pdfService;
        _emailService = emailService;
        _whatsAppUrlService = whatsAppUrlService;
    }

    [HttpPost]
    [HttpPost("from-quotation")]
    public async Task<IActionResult> CreateFromQuotation([FromBody] CreateInvoiceDto request, CancellationToken cancellationToken)
    {
        var result = await _invoiceService.CreateFromQuotationAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
            if (result.Error.Code == "Invoice.AlreadyInvoiced")
            {
                return StatusCode(StatusCodes.Status409Conflict, new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpPost("commercial")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateCommercial([FromBody] CreateCommercialInvoiceDto request, CancellationToken cancellationToken)
    {
        var result = await _invoiceService.CreateCommercialInvoiceAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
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
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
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
            if (pdfResult.Error.Code == "Auth.Forbidden" || pdfResult.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = pdfResult.Error.Code, message = pdfResult.Error.Message });
            }
            return NotFound(new { error = pdfResult.Error.Code, message = pdfResult.Error.Message });
        }

        var invoiceResult = await _invoiceService.GetByIdAsync(id, cancellationToken);
        var fileName = invoiceResult.IsSuccess
            ? $"Invoice-{invoiceResult.Value.InvoiceNumber}.pdf"
            : $"Invoice-{id}.pdf";

        return File(pdfResult.Value, "application/pdf", fileName);
    }

    [HttpPost("{id:long}/send-email")]
    public async Task<IActionResult> SendEmail(long id, [FromBody] SendEmailRequestDto? request, CancellationToken cancellationToken)
    {
        var dto = request ?? new SendEmailRequestDto();
        var result = await _emailService.SendInvoiceEmailAsync(id, dto, cancellationToken);

        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpGet("{id:long}/whatsapp-url")]
    public async Task<IActionResult> GetWhatsAppUrl(long id, CancellationToken cancellationToken)
    {
        var result = await _whatsAppUrlService.GenerateInvoiceWhatsAppUrlAsync(id, cancellationToken);

        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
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
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPut("{id:long}/details")]
    public async Task<IActionResult> UpdateDetails(long id, [FromBody] UpdateInvoiceDetailsDto request, CancellationToken cancellationToken)
    {
        var result = await _invoiceService.UpdateDetailsAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPut("{id:long}/commercial")]
    public async Task<IActionResult> UpdateCommercial(long id, [FromBody] UpdateInvoiceCommercialDto request, CancellationToken cancellationToken)
    {
        var result = await _invoiceService.UpdateCommercialAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPut("{id:long}/items")]
    public async Task<IActionResult> UpdateItems(long id, [FromBody] UpdateInvoiceCommercialDto request, CancellationToken cancellationToken)
    {
        var result = await _invoiceService.UpdateCommercialAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPost("{id:long}/finalize")]
    public async Task<IActionResult> Finalize(long id, CancellationToken cancellationToken)
    {
        var result = await _invoiceService.FinalizeAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPost("{id:long}/payments")]
    public async Task<IActionResult> RecordPayment(long id, [FromBody] CreateInvoicePaymentDto request, CancellationToken cancellationToken)
    {
        var result = await _invoiceService.RecordPaymentAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }
}
