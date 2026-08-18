using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Company;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CompanyController : ControllerBase
{
    private readonly ICompanySettingsService _companySettingsService;

    public CompanyController(ICompanySettingsService companySettingsService)
    {
        _companySettingsService = companySettingsService;
    }

    [HttpGet("settings")]
    [Authorize(Policy = "RequireTechnicianOrAdmin")]
    public async Task<IActionResult> GetSettings(CancellationToken cancellationToken)
    {
        var result = await _companySettingsService.GetSettingsAsync(cancellationToken);
        return Ok(result.Value);
    }

    [HttpPut("settings")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> UpdateSettings([FromBody] CompanySettingsDto request, CancellationToken cancellationToken)
    {
        var result = await _companySettingsService.UpdateSettingsAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }

        return Ok(result.Value);
    }
}
