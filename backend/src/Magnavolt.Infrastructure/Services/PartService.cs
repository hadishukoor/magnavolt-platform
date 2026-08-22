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
    private readonly ICurrentUserService _currentUserService;

    public PartService(MagnavoltDbContext dbContext, ICurrentUserService currentUserService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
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

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            _dbContext.Parts.Add(part);
            await _dbContext.SaveChangesAsync(cancellationToken);

            // Immutable Movement Ledger: Trace initial inventory balance
            if (part.StockQuantity > 0)
            {
                var movement = new StockMovement
                {
                    PartId = part.Id,
                    MovementType = "InitialStock",
                    QuantityBefore = 0,
                    QuantityDelta = part.StockQuantity,
                    QuantityAfter = part.StockQuantity,
                    ReferenceType = "Manual",
                    ReferenceCode = part.PartNumber,
                    Reason = "Initial manual product cataloging",
                    PerformedByUserId = _currentUserService.UserId,
                    PerformedByUserName = _currentUserService.Username ?? "Administrator",
                    CreatedAt = DateTime.UtcNow
                };
                _dbContext.StockMovements.Add(movement);
                await _dbContext.SaveChangesAsync(cancellationToken);
            }

            await transaction.CommitAsync(cancellationToken);
            return Result.Success(MapToDto(part));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<PartDto>(new Error("Part.CreationFailed", $"Failed to create spare part: {ex.Message}"));
        }
    }

    public async Task<Result<PartDto>> UpdateAsync(long id, UpdatePartDto request, CancellationToken cancellationToken = default)
    {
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

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var part = await _dbContext.Parts
                .FromSqlRaw("SELECT * FROM `parts` WHERE `id` = {0} FOR UPDATE", id)
                .FirstOrDefaultAsync(cancellationToken);

            if (part is null)
            {
                return Result.Failure<PartDto>(new Error("Part.NotFound", $"Part with ID {id} was not found."));
            }

            var oldStock = part.StockQuantity;
            var delta = request.StockQuantity - oldStock;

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

            if (delta != 0)
            {
                var movement = new StockMovement
                {
                    PartId = part.Id,
                    MovementType = "ManualAdjustment",
                    QuantityBefore = oldStock,
                    QuantityDelta = delta,
                    QuantityAfter = request.StockQuantity,
                    ReferenceType = "ManualEdit",
                    ReferenceCode = part.PartNumber,
                    Reason = "Manual product edit form adjustment",
                    PerformedByUserId = _currentUserService.UserId,
                    PerformedByUserName = _currentUserService.Username ?? "Administrator",
                    CreatedAt = DateTime.UtcNow
                };
                _dbContext.StockMovements.Add(movement);
            }

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return Result.Success(MapToDto(part));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<PartDto>(new Error("Part.UpdateFailed", $"Failed to update spare part: {ex.Message}"));
        }
    }

    public async Task<Result<PartDto>> UpdateStockQuantityAsync(long id, UpdateStockQuantityDto request, CancellationToken cancellationToken = default)
    {
        if (request.StockQuantity < 0)
        {
            return Result.Failure<PartDto>(new Error("Part.InvalidStockQuantity", "Stock quantity cannot be negative."));
        }

        if (string.IsNullOrWhiteSpace(request.Reason))
        {
            return Result.Failure<PartDto>(new Error("Part.ReasonRequired", "Reason for stock adjustment is required."));
        }

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            var part = await _dbContext.Parts
                .FromSqlRaw("SELECT * FROM `parts` WHERE `id` = {0} FOR UPDATE", id)
                .FirstOrDefaultAsync(cancellationToken);

            if (part is null)
            {
                return Result.Failure<PartDto>(new Error("Part.NotFound", $"Part with ID {id} was not found."));
            }

            var oldStock = part.StockQuantity;
            var delta = request.StockQuantity - oldStock;

            part.StockQuantity = request.StockQuantity;
            part.StockStatus = DeriveStockStatus(request.StockQuantity);
            part.UpdatedAt = DateTime.UtcNow;

            if (delta != 0)
            {
                var movement = new StockMovement
                {
                    PartId = part.Id,
                    MovementType = "ManualAdjustment",
                    QuantityBefore = oldStock,
                    QuantityDelta = delta,
                    QuantityAfter = request.StockQuantity,
                    ReferenceType = "ManualAdjustment",
                    ReferenceCode = part.PartNumber,
                    Reason = request.Reason.Trim(),
                    Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim(),
                    PerformedByUserId = _currentUserService.UserId,
                    PerformedByUserName = _currentUserService.Username ?? "Administrator",
                    CreatedAt = DateTime.UtcNow
                };
                _dbContext.StockMovements.Add(movement);

                _dbContext.AuditLogs.Add(new AuditLog
                {
                    EntityName = "Part",
                    EntityId = part.Id,
                    Action = $"Stock adjusted for {part.PartNumber} ({part.PartName}) from {oldStock} to {request.StockQuantity} (Delta: {(delta > 0 ? "+" : "")}{delta}). Reason: {request.Reason.Trim()}",
                    PerformedByUserId = _currentUserService.UserId ?? 1,
                    CreatedAt = DateTime.UtcNow
                });
            }

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return Result.Success(MapToDto(part));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result.Failure<PartDto>(new Error("Part.StockAdjustmentFailed", $"Failed to adjust stock: {ex.Message}"));
        }
    }

    public async Task<Result<IReadOnlyList<StockMovementDto>>> GetStockMovementsAsync(long partId, CancellationToken cancellationToken = default)
    {
        var movements = await _dbContext.StockMovements
            .AsNoTracking()
            .Where(sm => sm.PartId == partId)
            .OrderByDescending(sm => sm.CreatedAt)
            .ThenByDescending(sm => sm.Id)
            .Select(sm => new StockMovementDto(
                sm.Id,
                sm.PartId,
                sm.MovementType,
                sm.QuantityBefore,
                sm.QuantityDelta,
                sm.QuantityAfter,
                sm.ReferenceType,
                sm.ReferenceId,
                sm.ReferenceCode,
                sm.Reason,
                sm.Notes,
                sm.PerformedByUserId,
                sm.PerformedByUserName,
                sm.CreatedAt
            ))
            .ToListAsync(cancellationToken);

        return Result.Success<IReadOnlyList<StockMovementDto>>(movements);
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

        if (!string.IsNullOrWhiteSpace(filter.Category) && filter.Category != "ALL")
        {
            query = query.Where(p => p.Category == filter.Category);
        }

        if (filter.StockStatus.HasValue)
        {
            query = query.Where(p => p.StockStatus == filter.StockStatus.Value);
        }

        if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
        {
            var term = filter.SearchTerm.Trim().ToLower();
            query = query.Where(p =>
                p.PartNumber.ToLower().Contains(term) ||
                p.PartName.ToLower().Contains(term) ||
                (p.Description != null && p.Description.ToLower().Contains(term)) ||
                p.Category.ToLower().Contains(term)
            );
        }

        var parts = await query
            .OrderBy(p => p.PartName)
            .Select(p => MapToDto(p))
            .ToListAsync(cancellationToken);

        return Result.Success<IReadOnlyList<PartDto>>(parts);
    }

    public async Task<Result> DeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        var part = await _dbContext.Parts.FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
        if (part is null)
        {
            return Result.Failure(new Error("Part.NotFound", $"Part with ID {id} was not found."));
        }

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

        // Pre-query database for any existing part numbers
        var incomingPartNumbers = request.Items
            .Where(i => !string.IsNullOrWhiteSpace(i.PartNumber))
            .Select(i => i.PartNumber.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var existingPartNumbers = await _dbContext.Parts
            .Where(p => incomingPartNumbers.Contains(p.PartNumber))
            .Select(p => p.PartNumber)
            .ToListAsync(cancellationToken);

        var existingSet = new HashSet<string>(existingPartNumbers, StringComparer.OrdinalIgnoreCase);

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

                if (existingSet.Contains(pn))
                {
                    errors.Add(new BulkImportErrorDto(row, pn, $"Part Number '{pn}' already exists in the system database."));
                }
                else if (seenPartNumbers.TryGetValue(pn, out var prevRow))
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

            // Record InitialStock movements for imported parts
            var initialMovements = entities
                .Where(p => p.StockQuantity > 0)
                .Select(p => new StockMovement
                {
                    PartId = p.Id,
                    MovementType = "InitialStock",
                    QuantityBefore = 0,
                    QuantityDelta = p.StockQuantity,
                    QuantityAfter = p.StockQuantity,
                    ReferenceType = "ExcelImport",
                    ReferenceCode = p.PartNumber,
                    Reason = "Initial bulk catalog import",
                    PerformedByUserId = _currentUserService.UserId,
                    PerformedByUserName = _currentUserService.Username ?? "Administrator",
                    CreatedAt = DateTime.UtcNow
                })
                .ToList();

            if (initialMovements.Count > 0)
            {
                _dbContext.StockMovements.AddRange(initialMovements);
                await _dbContext.SaveChangesAsync(cancellationToken);
            }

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
            var movementsToLog = new List<StockMovement>();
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

                    var isCatalogChanged = existingPart.PartName != cleanName
                        || existingPart.Category != cleanCategory
                        || (existingPart.Description ?? string.Empty) != (cleanDesc ?? string.Empty)
                        || existingPart.DefaultSellingPrice != item.DefaultSellingPriceAed
                        || existingPart.MinimumStockQuantity != minStock
                        || (existingPart.ImageUrl ?? string.Empty) != (cleanImg ?? string.Empty)
                        || existingPart.IsActive != item.IsActive;

                    var isStockChanged = existingPart.StockQuantity != item.StockQuantity;
                    var oldStock = existingPart.StockQuantity;
                    var delta = item.StockQuantity - oldStock;

                    if (isStockChanged)
                    {
                        inventoryChangedCount++;
                        movementsToLog.Add(new StockMovement
                        {
                            PartId = existingPart.Id,
                            MovementType = "CatalogSync",
                            QuantityBefore = oldStock,
                            QuantityDelta = delta,
                            QuantityAfter = item.StockQuantity,
                            ReferenceType = "ExcelSync",
                            ReferenceCode = existingPart.PartNumber,
                            Reason = "Catalog synchronization spreadsheet update",
                            PerformedByUserId = _currentUserService.UserId,
                            PerformedByUserName = _currentUserService.Username ?? "Administrator",
                            CreatedAt = DateTime.UtcNow
                        });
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
                await _dbContext.SaveChangesAsync(cancellationToken);

                // Add InitialStock movements for newly created parts with stock > 0
                foreach (var np in newParts.Where(p => p.StockQuantity > 0))
                {
                    movementsToLog.Add(new StockMovement
                    {
                        PartId = np.Id,
                        MovementType = "InitialStock",
                        QuantityBefore = 0,
                        QuantityDelta = np.StockQuantity,
                        QuantityAfter = np.StockQuantity,
                        ReferenceType = "ExcelSync",
                        ReferenceCode = np.PartNumber,
                        Reason = "Catalog synchronization new product",
                        PerformedByUserId = _currentUserService.UserId,
                        PerformedByUserName = _currentUserService.Username ?? "Administrator",
                        CreatedAt = DateTime.UtcNow
                    });
                }
            }

            if (movementsToLog.Count > 0)
            {
                _dbContext.StockMovements.AddRange(movementsToLog);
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
