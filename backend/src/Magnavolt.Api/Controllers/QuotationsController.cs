using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Notifications;
using Magnavolt.Application.Quotations;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireTechnicianOrAdmin")]
public class QuotationsController : ControllerBase
{
    private readonly IQuotationService _quotationService;
    private readonly IPdfService _pdfService;
    private readonly IEmailService _emailService;
    private readonly IWhatsAppUrlService _whatsAppUrlService;

    public QuotationsController(
        IQuotationService quotationService,
        IPdfService pdfService,
        IEmailService emailService,
        IWhatsAppUrlService whatsAppUrlService)
    {
        _quotationService = quotationService;
        _pdfService = pdfService;
        _emailService = emailService;
        _whatsAppUrlService = whatsAppUrlService;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateQuotationDto request, CancellationToken cancellationToken)
    {
        var result = await _quotationService.CreateAsync(request, cancellationToken);

        if (result.IsFailure)
        {
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
            if (result.Error.Code == "Quotation.AlreadyExists")
            {
                return StatusCode(StatusCodes.Status409Conflict, new { error = result.Error.Code, message = result.Error.Message });
            }
            if (result.Error.Code == "Quotation.ServiceRequestNotFound")
            {
                return StatusCode(StatusCodes.Status404NotFound, new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpPost("commercial")]
    public async Task<IActionResult> CreateCommercial([FromBody] CreateCommercialQuotationDto request, CancellationToken cancellationToken)
    {
        var result = await _quotationService.CreateCommercialAsync(request, cancellationToken);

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

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] CreateQuotationDto request, CancellationToken cancellationToken)
    {
        var result = await _quotationService.UpdateAsync(id, request, cancellationToken);

        if (result.IsFailure)
        {
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
            if (result.Error.Code == "Quotation.NotFound")
            {
                return NotFound(new { error = result.Error.Code, message = result.Error.Message });
            }
            if (result.Error.Code == "Quotation.Locked")
            {
                return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPut("{id:long}/commercial-full")]
    public async Task<IActionResult> UpdateCommercialQuotation(long id, [FromBody] CreateCommercialQuotationDto request, CancellationToken cancellationToken)
    {
        var result = await _quotationService.UpdateCommercialQuotationAsync(id, request, cancellationToken);

        if (result.IsFailure)
        {
            if (result.Error.Code == "Auth.Forbidden" || result.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = result.Error.Code, message = result.Error.Message });
            }
            if (result.Error.Code == "Quotation.NotFound")
            {
                return NotFound(new { error = result.Error.Code, message = result.Error.Message });
            }
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var result = await _quotationService.GetAllAsync(cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("eligible-service-requests")]
    public async Task<IActionResult> GetEligibleServiceRequests(CancellationToken cancellationToken)
    {
        var result = await _quotationService.GetEligibleServiceRequestsForQuotationAsync(cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        var result = await _quotationService.GetByIdAsync(id, cancellationToken);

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
        var pdfResult = await _pdfService.GenerateQuotationPdfAsync(id, cancellationToken);
        if (pdfResult.IsFailure)
        {
            if (pdfResult.Error.Code == "Access.Forbidden")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { error = pdfResult.Error.Code, message = pdfResult.Error.Message });
            }
            return NotFound(new { error = pdfResult.Error.Code, message = pdfResult.Error.Message });
        }

        var quotationResult = await _quotationService.GetByIdAsync(id, cancellationToken);
        var fileName = quotationResult.IsSuccess
            ? $"Quotation-{quotationResult.Value.QuotationNumber}.pdf"
            : $"Quotation-{id}.pdf";

        return File(pdfResult.Value, "application/pdf", fileName);
    }

    [HttpPost("{id:long}/send-email")]
    public async Task<IActionResult> SendEmail(long id, [FromBody] SendEmailRequestDto? request, CancellationToken cancellationToken)
    {
        var dto = request ?? new SendEmailRequestDto();
        var result = await _emailService.SendQuotationEmailAsync(id, dto, cancellationToken);

        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpGet("{id:long}/whatsapp-url")]
    public async Task<IActionResult> GetWhatsAppUrl(long id, CancellationToken cancellationToken)
    {
        var result = await _whatsAppUrlService.GenerateQuotationWhatsAppUrlAsync(id, cancellationToken);

        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPatch("{id:long}/status")]
    [HttpPut("{id:long}/status")]
    public async Task<IActionResult> UpdateStatus(long id, [FromBody] UpdateQuotationStatusDto request, CancellationToken cancellationToken)
    {
        var result = await _quotationService.UpdateStatusAsync(id, request, cancellationToken);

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
    public async Task<IActionResult> UpdateCommercial(long id, [FromBody] UpdateQuotationCommercialDto request, CancellationToken cancellationToken)
    {
        var result = await _quotationService.UpdateCommercialAsync(id, request, cancellationToken);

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

    [HttpPost("{id:long}/revise")]
    public async Task<IActionResult> Revise(long id, [FromBody] CreateQuotationDto request, CancellationToken cancellationToken)
    {
        var result = await _quotationService.ReviseAsync(id, request, cancellationToken);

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
}
