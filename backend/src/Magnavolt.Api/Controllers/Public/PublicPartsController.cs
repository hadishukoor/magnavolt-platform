using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;

namespace Magnavolt.Api.Controllers.Public;

[ApiController]
[Route("api/public/parts")]
[AllowAnonymous]
public class PublicPartsController : ControllerBase
{
    private readonly IPublicWebsiteService _publicWebsiteService;

    public PublicPartsController(IPublicWebsiteService publicWebsiteService)
    {
        _publicWebsiteService = publicWebsiteService;
    }

    [HttpGet]
    public async Task<IActionResult> GetParts([FromQuery] string? category, [FromQuery] string? searchTerm, CancellationToken cancellationToken)
    {
        var result = await _publicWebsiteService.GetPublicPartsCatalogAsync(category, searchTerm, cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetPartById(long id, CancellationToken cancellationToken)
    {
        var result = await _publicWebsiteService.GetPublicPartByIdAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }
}
