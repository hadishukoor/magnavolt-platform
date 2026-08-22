using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Parts;

namespace Magnavolt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PartsController : ControllerBase
{
    private readonly IPartService _partService;

    public PartsController(IPartService partService)
    {
        _partService = partService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] PartFilterDto filter, CancellationToken cancellationToken)
    {
        var result = await _partService.GetAllAsync(filter, cancellationToken);
        return Ok(result.Value);
    }

    [HttpGet("{id:long}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        var result = await _partService.GetByIdAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return NotFound(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPost]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Create([FromBody] CreatePartDto request, CancellationToken cancellationToken)
    {
        var result = await _partService.CreateAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, result.Value);
    }

    [HttpPost("bulk-import")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> BulkImport([FromBody] BulkCreatePartsDto request, CancellationToken cancellationToken)
    {
        var result = await _partService.BulkImportAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPost("bulk-sync")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> BulkSync([FromBody] BulkSyncPartsDto request, CancellationToken cancellationToken)
    {
        var result = await _partService.BulkSyncAsync(request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPut("{id:long}")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Update(long id, [FromBody] UpdatePartDto request, CancellationToken cancellationToken)
    {
        var result = await _partService.UpdateAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpPatch("{id:long}/stock")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> UpdateStockQuantity(long id, [FromBody] UpdateStockQuantityDto request, CancellationToken cancellationToken)
    {
        var result = await _partService.UpdateStockQuantityAsync(id, request, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpGet("{id:long}/movements")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> GetStockMovements(long id, CancellationToken cancellationToken)
    {
        var result = await _partService.GetStockMovementsAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return Ok(result.Value);
    }

    [HttpDelete("{id:long}")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> Delete(long id, CancellationToken cancellationToken)
    {
        var result = await _partService.DeleteAsync(id, cancellationToken);
        if (result.IsFailure)
        {
            return BadRequest(new { error = result.Error.Code, message = result.Error.Message });
        }

        return NoContent();
    }

    [HttpPost("upload-image")]
    [Authorize(Policy = "RequireAdmin")]
    public async Task<IActionResult> UploadProductImage(Microsoft.AspNetCore.Http.IFormFile image, CancellationToken cancellationToken)
    {
        if (image == null || image.Length == 0)
        {
            return BadRequest(new { message = "No image file provided." });
        }

        if (image.Length > 5 * 1024 * 1024)
        {
            return BadRequest(new { message = "Image size exceeds 5MB limit." });
        }

        var ext = System.IO.Path.GetExtension(image.FileName).ToLowerInvariant();
        var allowed = new System.Collections.Generic.HashSet<string>(System.StringComparer.OrdinalIgnoreCase) { ".jpg", ".jpeg", ".png", ".webp" };
        if (!allowed.Contains(ext))
        {
            return BadRequest(new { message = "Only JPG, PNG, and WebP images are allowed." });
        }

        var webRoot = System.IO.Path.Combine(System.IO.Directory.GetCurrentDirectory(), "wwwroot", "images", "parts");
        if (!System.IO.Directory.Exists(webRoot))
        {
            System.IO.Directory.CreateDirectory(webRoot);
        }

        var filename = $"{System.Guid.NewGuid()}{ext}";
        var physicalPath = System.IO.Path.Combine(webRoot, filename);

        using (var stream = new System.IO.FileStream(physicalPath, System.IO.FileMode.Create))
        {
            await image.CopyToAsync(stream, cancellationToken);
        }

        var relativePath = $"/images/parts/{filename}";
        return Ok(new { imageUrl = relativePath });
    }
}
