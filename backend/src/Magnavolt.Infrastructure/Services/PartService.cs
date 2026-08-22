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

    public async Task<Result<BulkImportResultDto>> BulkImportAsync(BulkCreatePartsDto request, CancellationToken cancellationToken = default)
    {
        if (request?.Items == null || request.Items.Count == 0)
        {
            return Result.Failure<BulkImportResultDto>(new Error("Part.EmptyImport", "No spare part items were provided for import."));
        }

        var errors = new List<BulkImportErrorDto>();
        var seenPartNumbers = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);

        // Pre-query database for any existing part numbers in this batch
        var candidatePartNumbers = request.Items
            .Where(i => !string.IsNullOrWhiteSpace(i.PartNumber))
            .Select(i => i.PartNumber.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var existingDbPartNumbers = await _dbContext.Parts
            .AsNoTracking()
            .Where(p => candidatePartNumbers.Contains(p.PartNumber))
            .Select(p => p.PartNumber)
            .ToListAsync(cancellationToken);

        var existingDbSet = new HashSet<string>(existingDbPartNumbers, StringComparer.OrdinalIgnoreCase);

        // Authoritative row-by-row server-side validation
        foreach (var item in request.Items)
        {
            var row = item.RowNumber > 0 ? item.RowNumber : 1;
            var pn = item.PartNumber?.Trim() ?? string.Empty;

            // 1. Part Number Validation
            if (string.IsNullOrWhiteSpace(pn))
            {
                errors.Add(new BulkImportErrorDto(row, null, "Part Number is required."));
            }
            else
            {
                if (pn.Length > 50)
                {
                    errors.Add(new BulkImportErrorDto(row, pn, "Part Number cannot exceed 50 characters."));
                }

                if (seenPartNumbers.TryGetValue(pn, out var prevRow))
                {
                    errors.Add(new BulkImportErrorDto(row, pn, $"Duplicate Part Number inside spreadsheet (first appeared on row {prevRow})."));
                }
                else
                {
                    seenPartNumbers[pn] = row;
                }

                if (existingDbSet.Contains(pn))
                {
                    errors.Add(new BulkImportErrorDto(row, pn, $"Part Number '{pn}' already exists in the catalog database."));
                }
            }

            // 2. Part Name Validation
            if (string.IsNullOrWhiteSpace(item.PartName))
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Part Name is required."));
            }
            else if (item.PartName.Trim().Length > 150)
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Part Name cannot exceed 150 characters."));
            }

            // 3. Category Validation (Required for V1, no silent fallback)
            if (string.IsNullOrWhiteSpace(item.Category))
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Category is required."));
            }
            else if (item.Category.Trim().Length > 50)
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Category cannot exceed 50 characters."));
            }

            // 4. Selling Price Validation
            if (item.DefaultSellingPriceAed < 0)
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Selling Price (AED) cannot be negative."));
            }

            // 5. Stock Quantity Validation
            if (item.StockQuantity < 0)
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Initial Stock Quantity cannot be negative."));
            }

            // 6. Minimum Stock Threshold Validation
            if (item.MinimumStockQuantity < 0)
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Minimum Stock Threshold cannot be negative."));
            }
        }

        // All-or-Nothing V1 Policy: If any error exists, reject entire batch
        if (errors.Count > 0)
        {
            return Result.Success(new BulkImportResultDto(false, 0, errors));
        }

        // Transactional Batch Insert
        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var entities = request.Items.Select(i => new Part
            {
                PartNumber = i.PartNumber.Trim(),
                PartName = i.PartName.Trim(),
                Category = i.Category.Trim(),
                Description = string.IsNullOrWhiteSpace(i.Description) ? null : i.Description.Trim(),
                StockQuantity = i.StockQuantity,
                MinimumStockQuantity = i.MinimumStockQuantity > 0 ? i.MinimumStockQuantity : 5,
                DefaultSellingPrice = i.DefaultSellingPriceAed,
                StockStatus = DeriveStockStatus(i.StockQuantity),
                ImageUrl = string.IsNullOrWhiteSpace(i.ImageUrl) ? null : i.ImageUrl.Trim(),
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }).ToList();

            _dbContext.Parts.AddRange(entities);
            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return Result.Success(new BulkImportResultDto(true, entities.Count, Array.Empty<BulkImportErrorDto>()));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<BulkImportResultDto>(new Error("Part.BulkImportFailed", $"Database transactional import failed: {ex.Message}"));
        }
    }

    public async Task<Result<BulkSyncResultDto>> BulkSyncAsync(BulkSyncPartsDto request, CancellationToken cancellationToken = default)
    {
        if (request?.Items == null || request.Items.Count == 0)
        {
            return Result.Failure<BulkSyncResultDto>(new Error("Part.EmptySync", "No spare part items were provided for synchronization."));
        }

        var errors = new List<BulkImportErrorDto>();
        var conflicts = new List<BulkSyncConflictDto>();
        var seenPartNumbers = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);

        // Pre-query database for any existing part records matching the incoming part numbers
        var candidatePartNumbers = request.Items
            .Where(i => !string.IsNullOrWhiteSpace(i.PartNumber))
            .Select(i => i.PartNumber.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var existingDbParts = await _dbContext.Parts
            .Where(p => candidatePartNumbers.Contains(p.PartNumber))
            .ToDictionaryAsync(p => p.PartNumber.Trim(), p => p, StringComparer.OrdinalIgnoreCase, cancellationToken);

        // Validation & Concurrency Check Loop
        foreach (var item in request.Items)
        {
            var row = item.RowNumber > 0 ? item.RowNumber : 1;
            var pn = item.PartNumber?.Trim() ?? string.Empty;

            // 1. Part Number Validation
            if (string.IsNullOrWhiteSpace(pn))
            {
                errors.Add(new BulkImportErrorDto(row, null, "Part Number is required."));
            }
            else
            {
                if (pn.Length > 50)
                {
                    errors.Add(new BulkImportErrorDto(row, pn, "Part Number cannot exceed 50 characters."));
                }

                if (seenPartNumbers.TryGetValue(pn, out var prevRow))
                {
                    errors.Add(new BulkImportErrorDto(row, pn, $"Duplicate Part Number inside spreadsheet (first appeared on row {prevRow})."));
                }
                else
                {
                    seenPartNumbers[pn] = row;
                }
            }

            // 2. Part Name Validation
            if (string.IsNullOrWhiteSpace(item.PartName))
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Part Name is required."));
            }
            else if (item.PartName.Trim().Length > 150)
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Part Name cannot exceed 150 characters."));
            }

            // 3. Category Validation
            if (string.IsNullOrWhiteSpace(item.Category))
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Category is required."));
            }
            else if (item.Category.Trim().Length > 50)
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Category cannot exceed 50 characters."));
            }

            // 4. Selling Price Validation
            if (item.DefaultSellingPriceAed < 0)
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Selling Price (AED) cannot be negative."));
            }

            // 5. Stock Quantity Validation
            if (item.StockQuantity < 0)
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Initial Stock Quantity cannot be negative."));
            }

            // 6. Minimum Stock Threshold Validation
            if (item.MinimumStockQuantity < 0)
            {
                errors.Add(new BulkImportErrorDto(row, pn, "Minimum Stock Threshold cannot be negative."));
            }

            // 7. Optimistic Concurrency Conflict Detection (for existing products)
            if (!string.IsNullOrWhiteSpace(pn) && existingDbParts.TryGetValue(pn, out var existingPart))
            {
                if (item.LastUpdatedAt.HasValue)
                {
                    // Check if the database was modified after the spreadsheet export timestamp (with 2s clock skew tolerance)
                    var dbUpdatedUtc = DateTime.SpecifyKind(existingPart.UpdatedAt, DateTimeKind.Utc);
                    var sheetUpdatedUtc = DateTime.SpecifyKind(item.LastUpdatedAt.Value, DateTimeKind.Utc);

                    if (dbUpdatedUtc > sheetUpdatedUtc.AddSeconds(2))
                    {
                        conflicts.Add(new BulkSyncConflictDto(
                            row,
                            pn,
                            $"Product '{pn}' ({existingPart.PartName}) was modified in the database ({dbUpdatedUtc:yyyy-MM-dd HH:mm:ss} UTC) after this spreadsheet was exported ({sheetUpdatedUtc:yyyy-MM-dd HH:mm:ss} UTC). Please export the latest catalog and merge changes.",
                            dbUpdatedUtc,
                            sheetUpdatedUtc
                        ));
                    }
                }
            }
        }

        // All-or-Nothing Rule: If any validation error or concurrency conflict exists, reject batch
        if (errors.Count > 0 || conflicts.Count > 0)
        {
            return Result.Success(new BulkSyncResultDto(false, 0, 0, 0, 0, errors, conflicts));
        }

        // Transactional Execution
        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var newParts = new List<Part>();
            var createdCount = 0;
            var updatedCount = 0;
            var inventoryChangedCount = 0;
            var unchangedCount = 0;

            foreach (var item in request.Items)
            {
                var pn = item.PartNumber.Trim();
                if (existingDbParts.TryGetValue(pn, out var existingPart))
                {
                    var cleanName = item.PartName.Trim();
                    var cleanCategory = item.Category.Trim();
                    var cleanDesc = string.IsNullOrWhiteSpace(item.Description) ? null : item.Description.Trim();
                    var cleanImg = string.IsNullOrWhiteSpace(item.ImageUrl) ? null : item.ImageUrl.Trim();
                    var minStock = item.MinimumStockQuantity > 0 ? item.MinimumStockQuantity : 5;

                    // Determine if any field changed
                    var isCatalogChanged = existingPart.PartName != cleanName
                        || existingPart.Category != cleanCategory
                        || (existingPart.Description ?? string.Empty) != (cleanDesc ?? string.Empty)
                        || existingPart.DefaultSellingPrice != item.DefaultSellingPriceAed
                        || existingPart.MinimumStockQuantity != minStock
                        || (existingPart.ImageUrl ?? string.Empty) != (cleanImg ?? string.Empty)
                        || existingPart.IsActive != item.IsActive;

                    var isStockChanged = existingPart.StockQuantity != item.StockQuantity;

                    if (isStockChanged)
                    {
                        inventoryChangedCount++;
                    }

                    if (isCatalogChanged || isStockChanged)
                    {
                        existingPart.PartName = cleanName;
                        existingPart.Category = cleanCategory;
                        existingPart.Description = cleanDesc;
                        existingPart.DefaultSellingPrice = item.DefaultSellingPriceAed;
                        existingPart.StockQuantity = item.StockQuantity;
                        existingPart.MinimumStockQuantity = minStock;
                        existingPart.StockStatus = DeriveStockStatus(item.StockQuantity);
                        existingPart.ImageUrl = cleanImg;
                        existingPart.IsActive = item.IsActive;
                        existingPart.UpdatedAt = DateTime.UtcNow;

                        updatedCount++;
                    }
                    else
                    {
                        unchangedCount++;
                    }
                }
                else
                {
                    // New Product to create
                    var newPart = new Part
                    {
                        PartNumber = pn,
                        PartName = item.PartName.Trim(),
                        Category = item.Category.Trim(),
                        Description = string.IsNullOrWhiteSpace(item.Description) ? null : item.Description.Trim(),
                        StockQuantity = item.StockQuantity,
                        MinimumStockQuantity = item.MinimumStockQuantity > 0 ? item.MinimumStockQuantity : 5,
                        DefaultSellingPrice = item.DefaultSellingPriceAed,
                        StockStatus = DeriveStockStatus(item.StockQuantity),
                        ImageUrl = string.IsNullOrWhiteSpace(item.ImageUrl) ? null : item.ImageUrl.Trim(),
                        IsActive = item.IsActive,
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };
                    newParts.Add(newPart);
                    createdCount++;
                }
            }

            if (newParts.Count > 0)
            {
                _dbContext.Parts.AddRange(newParts);
            }

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return Result.Success(new BulkSyncResultDto(
                true,
                createdCount,
                updatedCount,
                inventoryChangedCount,
                unchangedCount,
                Array.Empty<BulkImportErrorDto>(),
                Array.Empty<BulkSyncConflictDto>()
            ));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<BulkSyncResultDto>(new Error("Part.BulkSyncFailed", $"Database transactional sync failed: {ex.Message}"));
        }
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
