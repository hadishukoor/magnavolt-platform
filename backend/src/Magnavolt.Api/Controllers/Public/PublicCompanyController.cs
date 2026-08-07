using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;

namespace Magnavolt.Api.Controllers.Public;

[ApiController]
[Route("api/public/company")]
[AllowAnonymous]
public class PublicCompanyController : ControllerBase
{
    private readonly IPublicWebsiteService _publicWebsiteService;

    public PublicCompanyController(IPublicWebsiteService publicWebsiteService)
    {
        _publicWebsiteService = publicWebsiteService;
    }

    [HttpGet]
    public async Task<IActionResult> GetCompanyInfo(CancellationToken cancellationToken)
    {
        var result = await _publicWebsiteService.GetPublicCompanyInfoAsync(cancellationToken);
        return Ok(result.Value);
    }
}
