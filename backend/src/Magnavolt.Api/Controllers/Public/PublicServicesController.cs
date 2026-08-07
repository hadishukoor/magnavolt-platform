using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;

namespace Magnavolt.Api.Controllers.Public;

[ApiController]
[Route("api/public/services")]
[AllowAnonymous]
public class PublicServicesController : ControllerBase
{
    private readonly IPublicWebsiteService _publicWebsiteService;

    public PublicServicesController(IPublicWebsiteService publicWebsiteService)
    {
        _publicWebsiteService = publicWebsiteService;
    }

    [HttpGet("track/{referenceCode}")]
    public async Task<IActionResult> TrackStatus(string referenceCode, CancellationToken cancellationToken)
    {
        var result = await _publicWebsiteService.TrackServiceRequestAsync(referenceCode, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }
}
