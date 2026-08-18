using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireAdmin")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary([FromQuery] DateTime? from, [FromQuery] DateTime? to, CancellationToken cancellationToken = default)
    {
        var result = await _dashboardService.GetSummaryAsync(from, to, cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("low-stock")]
    public async Task<IActionResult> GetLowStockAlerts(CancellationToken cancellationToken = default)
    {
        var result = await _dashboardService.GetLowStockAlertsAsync(cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("recent-activity")]
    public async Task<IActionResult> GetRecentActivity([FromQuery] int limit = 10, CancellationToken cancellationToken = default)
    {
        var result = await _dashboardService.GetRecentActivityAsync(limit, cancellationToken);
        return Ok(result.Value);
    }
}
