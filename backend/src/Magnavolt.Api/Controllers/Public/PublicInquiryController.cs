using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Public;

namespace Magnavolt.Api.Controllers.Public;

[ApiController]
[Route("api/public/inquiry")]
[AllowAnonymous]
public class PublicInquiryController : ControllerBase
{
    private readonly IPublicWebsiteService _publicWebsiteService;

    public PublicInquiryController(IPublicWebsiteService publicWebsiteService)
    {
        _publicWebsiteService = publicWebsiteService;
    }

    [HttpPost]
    public async Task<IActionResult> SubmitInquiry([FromForm] CreatePublicInquiryDto request, CancellationToken cancellationToken)
    {
        var result = await _publicWebsiteService.SubmitPublicInquiryAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Created($"/api/public/services/track/{result.Value.ReferenceCode}", result.Value);
    }
}
