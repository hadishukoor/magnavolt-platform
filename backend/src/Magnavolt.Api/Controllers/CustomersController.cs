using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Customers;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireTechnicianOrAdmin")]
public class CustomersController : ControllerBase
{
    private readonly ICustomerService _customerService;

    public CustomersController(ICustomerService customerService)
    {
        _customerService = customerService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] string? filter, CancellationToken cancellationToken)
    {
        var result = await _customerService.SearchClientsAsync(search, filter, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string? q, [FromQuery] string? filter, CancellationToken cancellationToken)
    {
        var result = await _customerService.SearchClientsAsync(q, filter, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        var result = await _customerService.GetByIdAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpGet("{id:long}/history")]
    public async Task<IActionResult> GetCustomerHistory(long id, CancellationToken cancellationToken)
    {
        var result = await _customerService.GetCustomerHistoryAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPost]
    public async Task<IActionResult> QuickCreate([FromBody] QuickCreateCustomerDto dto, CancellationToken cancellationToken)
    {
        var result = await _customerService.QuickCreateAsync(dto, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpGet("{id:long}/locations")]
    public async Task<IActionResult> GetLocations(long id, CancellationToken cancellationToken)
    {
        var result = await _customerService.GetLocationsAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/locations")]
    public async Task<IActionResult> AddLocation(long id, [FromBody] CreateCustomerLocationDto dto, CancellationToken cancellationToken)
    {
        var result = await _customerService.AddLocationAsync(id, dto, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPut("{id:long}")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Update(long id, [FromBody] UpdateCustomerDto dto, CancellationToken cancellationToken)
    {
        var result = await _customerService.UpdateAsync(id, dto, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPost("{id:long}/archive")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Archive(long id, CancellationToken cancellationToken)
    {
        var result = await _customerService.ArchiveAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return NoContent();
    }

    [HttpPost("{id:long}/unarchive")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Unarchive(long id, CancellationToken cancellationToken)
    {
        var result = await _customerService.UnarchiveAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return NoContent();
    }

    [HttpDelete("{id:long}")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Delete(long id, [FromQuery] bool permanent = false, CancellationToken cancellationToken = default)
    {
        var result = permanent
            ? await _customerService.PermanentDeleteAsync(id, cancellationToken)
            : await _customerService.ArchiveAsync(id, cancellationToken);

        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return NoContent();
    }

    [HttpDelete("{id:long}/permanent")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> PermanentDelete(long id, CancellationToken cancellationToken)
    {
        var result = await _customerService.PermanentDeleteAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return NoContent();
    }

    [HttpGet("bulk-import/template")]
    [Authorize(Policy = "RequireAdmin")]
    public IActionResult DownloadTemplate()
    {
        var csv = "Customer Name,Company Name,Phone,Email,Facility / Location Name,Address,City,Emirate,Notes\n" +
                  "Ahmed Al-Mansoori,Apex Facilities Management,+971 50 123 4567,ahmed@apexfacilities.ae,Apex HQ,Level 12 Apex Tower Business Bay,Dubai,Dubai,Key contact for laundry equipment\n";
        var bytes = System.Text.Encoding.UTF8.GetBytes(csv);
        return File(bytes, "text/csv", "magnavolt_customer_import_template.csv");
    }

    [HttpPost("bulk-import/preview")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> BulkImportPreview([FromBody] BulkCustomerImportExecuteRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _customerService.PreviewBulkImportAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }

    [HttpPost("bulk-import/execute")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> BulkImportExecute([FromBody] BulkCustomerImportExecuteRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _customerService.ExecuteBulkImportAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { message = result.Error.Message });
        }
        return Ok(result.Value);
    }
}
