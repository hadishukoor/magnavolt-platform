using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Api.Controllers;

public record CustomerLookupDto(
    long Id,
    string FirstName,
    string LastName,
    string FullName,
    string Email,
    string Phone,
    long? CompanyId,
    string? CompanyName,
    string? LocationArea,
    string? ServiceAddress
);

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireTechnicianOrAdmin")]
public class CustomersController : ControllerBase
{
    private readonly MagnavoltDbContext _dbContext;

    public CustomersController(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search, CancellationToken cancellationToken)
    {
        var query = _dbContext.Customers
            .AsNoTracking()
            .Include(c => c.Company)
            .Where(c => !c.IsArchived);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(c => 
                c.FirstName.ToLower().Contains(term) ||
                c.LastName.ToLower().Contains(term) ||
                c.Phone.ToLower().Contains(term) ||
                c.Email.ToLower().Contains(term) ||
                (c.Company != null && c.Company.CompanyName.ToLower().Contains(term)));
        }

        var customers = await query
            .OrderBy(c => c.FirstName)
            .ThenBy(c => c.LastName)
            .Select(c => new CustomerLookupDto(
                c.Id,
                c.FirstName,
                c.LastName,
                $"{c.FirstName} {c.LastName}".Trim(),
                c.Email,
                c.Phone,
                c.CompanyId,
                c.Company != null ? c.Company.CompanyName : null,
                c.Company != null ? c.Company.City : "Dubai",
                c.Company != null ? c.Company.Address : null
            ))
            .ToListAsync(cancellationToken);

        return Ok(customers);
    }
}
