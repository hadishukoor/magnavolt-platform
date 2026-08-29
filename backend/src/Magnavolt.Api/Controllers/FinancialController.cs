using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireAdmin")]
public class FinancialController : ControllerBase
{
    private readonly IFinancialService _financialService;
    private readonly IPdfService _pdfService;

    public FinancialController(
        IFinancialService financialService,
        IPdfService pdfService)
    {
        _financialService = financialService;
        _pdfService = pdfService;
    }

    [HttpGet("overview")]
    public async Task<IActionResult> GetExecutiveSummary([FromQuery] DateTime? from, [FromQuery] DateTime? to, CancellationToken cancellationToken)
    {
        var result = await _financialService.GetExecutiveSummaryAsync(from, to, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("accounts")]
    public async Task<IActionResult> GetAllAccounts(
        [FromQuery] string? search,
        [FromQuery] bool overdueOnly = false,
        [FromQuery] bool balanceOnly = false,
        CancellationToken cancellationToken = default)
    {
        var result = await _financialService.GetAllAccountsAsync(search, overdueOnly, balanceOnly, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("accounts/{id:long}")]
    public async Task<IActionResult> GetAccountById(long id, [FromQuery] string type = "Company", CancellationToken cancellationToken = default)
    {
        var result = await _financialService.GetAccountByIdAsync(id, type, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("accounts/{id:long}/soa")]
    public async Task<IActionResult> GetCustomerSoa(
        long id,
        [FromQuery] string type = "Company",
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        CancellationToken cancellationToken = default)
    {
        var result = await _financialService.GetCustomerSoaAsync(id, type, from, to, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("accounts/{id:long}/soa/pdf")]
    public async Task<IActionResult> GetCustomerSoaPdf(
        long id,
        [FromQuery] string type = "Company",
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        CancellationToken cancellationToken = default)
    {
        var result = await _pdfService.GenerateCustomerSoaPdfAsync(id, type, from, to, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        var fileName = $"StatementOfAccount-{type}-{id}-{DateTime.UtcNow:yyyyMMdd}.pdf";
        return File(result.Value, "application/pdf", fileName);
    }

    [HttpGet("accounts/{id:long}/outstanding")]
    public async Task<IActionResult> GetOutstandingInvoices(long id, [FromQuery] string type = "Company", CancellationToken cancellationToken = default)
    {
        var result = await _financialService.GetOutstandingInvoicesAsync(id, type, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("accounts/{id:long}/outstanding/pdf")]
    public async Task<IActionResult> GetOutstandingInvoicesPdf(long id, [FromQuery] string type = "Company", CancellationToken cancellationToken = default)
    {
        var result = await _pdfService.GenerateOutstandingInvoicesPdfAsync(id, type, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        var fileName = $"OutstandingInvoices-{type}-{id}-{DateTime.UtcNow:yyyyMMdd}.pdf";
        return File(result.Value, "application/pdf", fileName);
    }

    [HttpGet("accounts/{id:long}/payments")]
    public async Task<IActionResult> GetPaymentHistory(
        long id,
        [FromQuery] string type = "Company",
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        CancellationToken cancellationToken = default)
    {
        var result = await _financialService.GetPaymentHistoryAsync(id, type, from, to, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("accounts/{id:long}/payments/pdf")]
    public async Task<IActionResult> GetPaymentHistoryPdf(
        long id,
        [FromQuery] string type = "Company",
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        CancellationToken cancellationToken = default)
    {
        var result = await _pdfService.GeneratePaymentHistoryPdfAsync(id, type, from, to, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        var fileName = $"PaymentHistory-{type}-{id}-{DateTime.UtcNow:yyyyMMdd}.pdf";
        return File(result.Value, "application/pdf", fileName);
    }

    [HttpGet("accounts/{id:long}/work-history")]
    public async Task<IActionResult> GetWorkHistory(
        long id,
        [FromQuery] string type = "Company",
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        CancellationToken cancellationToken = default)
    {
        var result = await _financialService.GetWorkHistoryAsync(id, type, from, to, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("accounts/{id:long}/work-history/pdf")]
    public async Task<IActionResult> GetWorkHistoryPdf(
        long id,
        [FromQuery] string type = "Company",
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        CancellationToken cancellationToken = default)
    {
        var result = await _pdfService.GenerateWorkHistoryPdfAsync(id, type, from, to, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        var fileName = $"WorkHistory-{type}-{id}-{DateTime.UtcNow:yyyyMMdd}.pdf";
        return File(result.Value, "application/pdf", fileName);
    }
}
