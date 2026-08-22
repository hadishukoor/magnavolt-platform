using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.QuickFix;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Route("api/quick-fix")]
[Authorize(Policy = "RequireTechnicianOrAdmin")]
public class QuickFixController : ControllerBase
{
    private readonly IQuickFixService _quickFixService;

    public QuickFixController(IQuickFixService quickFixService)
    {
        _quickFixService = quickFixService;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] QuickFixRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _quickFixService.CreateQuickFixAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }
}
