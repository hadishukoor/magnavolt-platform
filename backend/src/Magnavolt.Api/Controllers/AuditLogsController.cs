using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Dashboard;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/audit-logs")]
[Authorize(Policy = "RequireAdmin")]
public class AuditLogsController : ControllerBase
{
    private readonly MagnavoltDbContext _dbContext;

    public AuditLogsController(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    [HttpGet]
    public async Task<IActionResult> GetAuditLogs(
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string? search = null,
        [FromQuery] string? entityName = null,
        [FromQuery] DateTime? fromDate = null,
        [FromQuery] DateTime? toDate = null,
        CancellationToken cancellationToken = default)
    {
        pageNumber = Math.Max(1, pageNumber);
        pageSize = Math.Clamp(pageSize, 1, 200);

        var query = _dbContext.AuditLogs
            .AsNoTracking()
            .Include(a => a.PerformedByUser)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(entityName))
        {
            var entity = entityName.Trim().ToLower();
            query = query.Where(a => a.EntityName.ToLower() == entity);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(a =>
                a.Action.ToLower().Contains(term) ||
                a.EntityName.ToLower().Contains(term) ||
                (a.PerformedByUser != null && a.PerformedByUser.Username.ToLower().Contains(term)) ||
                (a.PerformedByUserId == null && term.Contains("system"))
            );
        }

        if (fromDate.HasValue)
        {
            query = query.Where(a => a.CreatedAt >= fromDate.Value);
        }

        if (toDate.HasValue)
        {
            query = query.Where(a => a.CreatedAt <= toDate.Value);
        }

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderByDescending(a => a.CreatedAt)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Select(a => new RecentActivityDto
            {
                Id = a.Id,
                EntityName = a.EntityName,
                EntityId = a.EntityId,
                ActionText = a.Action,
                PerformedByUsername = a.PerformedByUser != null ? a.PerformedByUser.Username : "System",
                PerformedByRole = a.PerformedByUser != null ? a.PerformedByUser.Role : "System Admin",
                CreatedAt = a.CreatedAt
            })
            .ToListAsync(cancellationToken);

        return Ok(new PagedResult<RecentActivityDto>(items, totalCount, pageNumber, pageSize));
    }
}
