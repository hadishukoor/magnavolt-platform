using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.SparePartsOrders;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/admin/parts-orders")]
[Authorize(Policy = "RequireAdmin")]
public class AdminSparePartsOrdersController : ControllerBase
{
    private readonly ISparePartsOrderService _sparePartsOrderService;

    public AdminSparePartsOrdersController(ISparePartsOrderService sparePartsOrderService)
    {
        _sparePartsOrderService = sparePartsOrderService;
    }

    [HttpGet]
    public async Task<IActionResult> GetOrders(
        [FromQuery] string? searchTerm, 
        [FromQuery] string? status, 
        [FromQuery] string? paymentStatus, 
        CancellationToken cancellationToken)
    {
        var result = await _sparePartsOrderService.GetAdminSparePartsOrdersAsync(searchTerm, status, paymentStatus, cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetOrderById(long id, CancellationToken cancellationToken)
    {
        var result = await _sparePartsOrderService.GetAdminSparePartsOrderByIdAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPatch("{id:long}/status")]
    public async Task<IActionResult> UpdateStatus(
        long id, 
        [FromBody] UpdateSparePartsOrderStatusDto request, 
        CancellationToken cancellationToken)
    {
        var result = await _sparePartsOrderService.UpdateSparePartsOrderStatusAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPost("{id:long}/payments")]
    public async Task<IActionResult> RecordPayment(
        long id, 
        [FromBody] RecordSparePartsPaymentDto request, 
        CancellationToken cancellationToken)
    {
        var result = await _sparePartsOrderService.RecordSparePartsPaymentAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }
}
