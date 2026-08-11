using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Parts;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;

namespace Magnavolt.Infrastructure.Services;

public class PartService : IPartService
{
    private readonly MagnavoltDbContext _dbContext;

    public PartService(MagnavoltDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Result<PartDto>> CreateAsync(CreatePartDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.PartNumber))
        {
            return Result.Failure<PartDto>(new Error("Part.InvalidPartNumber", "Part number is required."));
        }

        if (string.IsNullOrWhiteSpace(request.PartName))
        {
            return Result.Failure<PartDto>(new Error("Part.InvalidPartName", "Part name is required."));
        }

        if (request.StockQuantity < 0)
        {
            return Result.Failure<PartDto>(new Error("Part.InvalidStockQuantity", "Stock quantity cannot be negative."));
        }

        if (request.DefaultSellingPriceAed < 0)
        {
            return Result.Failure<PartDto>(new Error("Part.InvalidSellingPrice", "Default selling price cannot be negative."));
        }

        var exists = await _dbContext.Parts
            .AnyAsync(p => p.PartNumber == request.PartNumber, cancellationToken);

        if (exists)
        {
            return Result.Failure<PartDto>(new Error("Part.DuplicatePartNumber", $"Part number '{request.PartNumber}' already exists."));
        }

        var stockStatus = DeriveStockStatus(request.StockQuantity);

        var part = new Part
        {
            PartNumber = request.PartNumber.Trim(),
            PartName = request.PartName.Trim(),
            Category = request.Category?.Trim() ?? "General",
            Description = request.Description?.Trim(),
            StockQuantity = request.StockQuantity,
            MinimumStockQuantity = request.MinimumStockQuantity > 0 ? request.MinimumStockQuantity : 5,
            DefaultSellingPrice = request.DefaultSellingPriceAed,
            StockStatus = stockStatus,
            ImageUrl = request.ImageUrl?.Trim(),
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _dbContext.Parts.Add(part);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(part));
    }

    public async Task<Result<PartDto>> UpdateAsync(long id, UpdatePartDto request, CancellationToken cancellationToken = default)
    {
        var part = await _dbContext.Parts.FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
        if (part is null)
        {
            return Result.Failure<PartDto>(new Error("Part.NotFound", $"Part with ID {id} was not found."));
        }

        if (string.IsNullOrWhiteSpace(request.PartName))
        {
            return Result.Failure<PartDto>(new Error("Part.InvalidPartName", "Part name is required."));
        }

        if (request.StockQuantity < 0)
        {
            return Result.Failure<PartDto>(new Error("Part.InvalidStockQuantity", "Stock quantity cannot be negative."));
        }

        if (request.DefaultSellingPriceAed < 0)
        {
            return Result.Failure<PartDto>(new Error("Part.InvalidSellingPrice", "Default selling price cannot be negative."));
        }

        part.PartName = request.PartName.Trim();
        part.Category = request.Category?.Trim() ?? part.Category;
        part.Description = request.Description?.Trim();
        part.StockQuantity = request.StockQuantity;
        part.MinimumStockQuantity = request.MinimumStockQuantity > 0 ? request.MinimumStockQuantity : part.MinimumStockQuantity;
        part.DefaultSellingPrice = request.DefaultSellingPriceAed;
        part.StockStatus = DeriveStockStatus(request.StockQuantity);
        part.ImageUrl = request.ImageUrl?.Trim();
        part.IsActive = request.IsActive;
        part.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(part));
    }

    public async Task<Result<PartDto>> UpdateStockQuantityAsync(long id, UpdateStockQuantityDto request, CancellationToken cancellationToken = default)
    {
        var part = await _dbContext.Parts.FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
        if (part is null)
        {
            return Result.Failure<PartDto>(new Error("Part.NotFound", $"Part with ID {id} was not found."));
        }

        if (request.StockQuantity < 0)
        {
            return Result.Failure<PartDto>(new Error("Part.InvalidStockQuantity", "Stock quantity cannot be negative."));
        }

        part.StockQuantity = request.StockQuantity;
        part.StockStatus = DeriveStockStatus(request.StockQuantity);
        part.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(MapToDto(part));
    }

    public async Task<Result<PartDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var part = await _dbContext.Parts
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

        if (part is null)
        {
            return Result.Failure<PartDto>(new Error("Part.NotFound", $"Part with ID {id} was not found."));
        }

        return Result.Success(MapToDto(part));
    }

    public async Task<Result<IReadOnlyList<PartDto>>> GetAllAsync(PartFilterDto filter, CancellationToken cancellationToken = default)
    {
        var query = _dbContext.Parts.AsNoTracking().AsQueryable();

        if (filter.IsActiveOnly)
        {
            query = query.Where(p => p.IsActive);
        }

        if (!string.IsNullOrWhiteSpace(filter.Category))
        {
            query = query.Where(p => p.Category.ToLower() == filter.Category.Trim().ToLower());
        }

        if (filter.StockStatus.HasValue)
        {
            query = query.Where(p => p.StockStatus == filter.StockStatus.Value);
        }

        if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
        {
            var search = filter.SearchTerm.Trim().ToLower();
            query = query.Where(p => p.PartNumber.ToLower().Contains(search) || p.PartName.ToLower().Contains(search) || (p.Description != null && p.Description.ToLower().Contains(search)));
        }

        var parts = await query.OrderBy(p => p.PartName).ToListAsync(cancellationToken);
        var dtos = parts.Select(MapToDto).ToList();

        return Result.Success<IReadOnlyList<PartDto>>(dtos);
    }

    public async Task<Result> DeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        var part = await _dbContext.Parts.FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
        if (part is null)
        {
            return Result.Failure(new Error("Part.NotFound", $"Part with ID {id} was not found."));
        }

        // Soft-delete archiving: Never physically delete row!
        part.IsActive = false;
        part.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }

    private static PartStockStatus DeriveStockStatus(int quantity)
    {
        return quantity > 0 ? PartStockStatus.InStock : PartStockStatus.OutOfStock;
    }

    private static PartDto MapToDto(Part p)
    {
        return new PartDto(
            p.Id,
            p.PartNumber,
            p.PartName,
            p.Category,
            p.Description,
            p.StockQuantity,
            p.MinimumStockQuantity,
            p.DefaultSellingPrice,
            p.StockStatus,
            p.ImageUrl,
            p.IsActive,
            p.CreatedAt,
            p.UpdatedAt
        );
    }
}
