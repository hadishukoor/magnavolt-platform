using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.SparePartsOrders;

namespace Magnavolt.Api.Controllers.Public;

[ApiController]
[Route("api/public")]
[AllowAnonymous]
public class PublicPartsController : ControllerBase
{
    private readonly IPublicWebsiteService _publicWebsiteService;
    private readonly ISparePartsOrderService _sparePartsOrderService;

    public PublicPartsController(
        IPublicWebsiteService publicWebsiteService,
        ISparePartsOrderService sparePartsOrderService)
    {
        _publicWebsiteService = publicWebsiteService;
        _sparePartsOrderService = sparePartsOrderService;
    }

    [HttpGet("parts")]
    public async Task<IActionResult> GetParts([FromQuery] string? category, [FromQuery] string? searchTerm, CancellationToken cancellationToken)
    {
        var result = await _publicWebsiteService.GetPublicPartsCatalogAsync(category, searchTerm, cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("parts/{id:long}")]
    public async Task<IActionResult> GetPartById(long id, CancellationToken cancellationToken)
    {
        var result = await _publicWebsiteService.GetPublicPartByIdAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPost("parts-orders")]
    [HttpPost("parts/orders")]
    public async Task<IActionResult> CreatePartsOrder([FromBody] CreatePublicSparePartsOrderDto request, CancellationToken cancellationToken)
    {
        var result = await _sparePartsOrderService.CreatePublicSparePartsOrderAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return CreatedAtAction(nameof(GetPartById), new { id = request.PartId }, result.Value);
    }
}
