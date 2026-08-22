using Microsoft.EntityFrameworkCore;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Application.Common.Models;
using Magnavolt.Application.SparePartsOrders;
using Magnavolt.Core.Entities;
using Magnavolt.Core.Enums;
using Magnavolt.Infrastructure.Data;
using System.Web;

namespace Magnavolt.Infrastructure.Services;

public class SparePartsOrderService : ISparePartsOrderService
{
    private readonly MagnavoltDbContext _dbContext;
    private readonly INotificationService _notificationService;
    private readonly ICurrentUserService _currentUserService;

    public SparePartsOrderService(
        MagnavoltDbContext dbContext,
        INotificationService notificationService,
        ICurrentUserService currentUserService)
    {
        _dbContext = dbContext;
        _notificationService = notificationService;
        _currentUserService = currentUserService;
    }

    public async Task<Result<PublicPartsOrderResultDto>> CreatePublicSparePartsOrderAsync(
        CreatePublicSparePartsOrderDto request, 
        CancellationToken cancellationToken = default)
    {
        // 1. Validate Part
        var part = await _dbContext.Parts.AsNoTracking().FirstOrDefaultAsync(p => p.Id == request.PartId && p.IsActive, cancellationToken);
        if (part == null)
        {
            return Result<PublicPartsOrderResultDto>.Failure<PublicPartsOrderResultDto>(
                new Error("Part.NotFound", $"Spare part with ID {request.PartId} was not found or is inactive."));
        }

        int qty = Math.Max(1, request.Quantity);

        if (string.IsNullOrWhiteSpace(request.FirstName) || string.IsNullOrWhiteSpace(request.LastName))
        {
            return Result<PublicPartsOrderResultDto>.Failure<PublicPartsOrderResultDto>(
                new Error("SparePartsOrder.InvalidCustomerName", "Customer first name and last name are required."));
        }

        if (string.IsNullOrWhiteSpace(request.Phone))
        {
            return Result<PublicPartsOrderResultDto>.Failure<PublicPartsOrderResultDto>(
                new Error("SparePartsOrder.InvalidPhone", "Contact phone number is required."));
        }

        if (string.IsNullOrWhiteSpace(request.DeliveryAddress))
        {
            return Result<PublicPartsOrderResultDto>.Failure<PublicPartsOrderResultDto>(
                new Error("SparePartsOrder.InvalidDeliveryAddress", "Delivery address is required."));
        }

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            // 2. Database-Authoritative Atomic Conditional Stock Deduction
            var rowsAffected = await _dbContext.Database.ExecuteSqlRawAsync(
                "UPDATE `parts` SET `stock_quantity` = `stock_quantity` - {0}, `updated_at` = UTC_TIMESTAMP() WHERE `id` = {1} AND `stock_quantity` >= {0} AND `is_active` = 1",
                new object[] { qty, part.Id },
                cancellationToken);

            if (rowsAffected == 0)
            {
                await transaction.RollbackAsync(cancellationToken);
                return Result<PublicPartsOrderResultDto>.Failure<PublicPartsOrderResultDto>(
                    new Error("Part.InsufficientStock", $"Insufficient stock for {part.PartName}. Available inventory was allocated by a concurrent order or is out of stock."));
            }

            // Sync updated part in EF tracking context
            var updatedPart = await _dbContext.Parts.FirstOrDefaultAsync(p => p.Id == part.Id, cancellationToken);
            if (updatedPart != null)
            {
                updatedPart.StockStatus = updatedPart.StockQuantity > 0 ? PartStockStatus.InStock : PartStockStatus.OutOfStock;
            }
            var newStock = updatedPart?.StockQuantity ?? 0;
            var oldStock = newStock + qty;

            // 3. Resolve Customer & Company
            Company? company = null;
            if (!string.IsNullOrWhiteSpace(request.CompanyName))
            {
                var compName = request.CompanyName.Trim();
                company = await _dbContext.Companies
                    .FirstOrDefaultAsync(c => c.CompanyName.ToLower() == compName.ToLower(), cancellationToken);

                if (company == null)
                {
                    company = new Company
                    {
                        CompanyName = compName,
                        City = string.IsNullOrWhiteSpace(request.City) ? "Dubai" : request.City.Trim(),
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };
                    _dbContext.Companies.Add(company);
                    await _dbContext.SaveChangesAsync(cancellationToken);
                }
            }

            var customer = await _dbContext.Customers
                .FirstOrDefaultAsync(c => c.Email.ToLower() == request.Email.Trim().ToLower() || c.Phone == request.Phone.Trim(), cancellationToken);

            if (customer == null)
            {
                customer = new Customer
                {
                    FirstName = request.FirstName.Trim(),
                    LastName = request.LastName.Trim(),
                    Email = request.Email.Trim(),
                    Phone = request.Phone.Trim(),
                    CompanyId = company?.Id,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                _dbContext.Customers.Add(customer);
                await _dbContext.SaveChangesAsync(cancellationToken);
            }

            // 4. Generate Reference Code (e.g. PO-2026-0001)
            var currentYear = DateTime.UtcNow.Year;
            var existingCount = await _dbContext.SparePartsOrders
                .CountAsync(o => o.CreatedAt.Year == currentYear, cancellationToken);
            var referenceCode = $"PO-{currentYear}-{(existingCount + 1):D4}";
            while (await _dbContext.SparePartsOrders.AnyAsync(o => o.OrderReference == referenceCode, cancellationToken))
            {
                existingCount++;
                referenceCode = $"PO-{currentYear}-{(existingCount + 1):D4}";
            }

            // 5. Commercial Price Snapshot & Calculations
            decimal unitPrice = part.DefaultSellingPrice;
            decimal subtotal = unitPrice * qty;
            decimal totalAmount = subtotal; // No discount initially

            var order = new SparePartsOrder
            {
                OrderReference = referenceCode,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
                Source = "Public Website",
                CustomerId = customer.Id,
                CompanyId = company?.Id,
                CustomerName = $"{request.FirstName.Trim()} {request.LastName.Trim()}",
                CustomerEmail = request.Email.Trim(),
                CustomerPhone = request.Phone.Trim(),
                CompanyName = company?.CompanyName ?? request.CompanyName,
                DeliveryAddress = request.DeliveryAddress.Trim(),
                City = string.IsNullOrWhiteSpace(request.City) ? "Dubai" : request.City.Trim(),
                DeliveryArea = request.DeliveryArea?.Trim(),
                DeliveryNotes = request.DeliveryNotes?.Trim(),
                Status = SparePartsOrderStatus.New,
                PaymentStatus = SparePartsPaymentStatus.Pending,
                Subtotal = subtotal,
                DiscountAmount = 0.00m,
                TotalAmount = totalAmount,
                AmountReceived = 0.00m,
                BalanceDue = totalAmount,
                Items = new List<SparePartsOrderItem>
                {
                    new SparePartsOrderItem
                    {
                        PartId = part.Id,
                        PartName = part.PartName,
                        PartNumber = part.PartNumber,
                        Quantity = qty,
                        UnitPrice = unitPrice, // Price Snapshot
                        LineTotal = subtotal,
                        TechnicalSpecifications = request.TechnicalSpecifications
                    }
                }
            };

            _dbContext.SparePartsOrders.Add(order);
            await _dbContext.SaveChangesAsync(cancellationToken);

            var buyerName = $"{request.FirstName.Trim()} {request.LastName.Trim()}";
            var performerId = _currentUserService.IsAuthenticated ? _currentUserService.UserId : null;
            var performerName = _currentUserService.IsAuthenticated && !string.IsNullOrWhiteSpace(_currentUserService.Username)
                ? _currentUserService.Username
                : $"{buyerName} (Public Customer)";

            // 6. Record StockMovement
            var movement = new StockMovement
            {
                PartId = part.Id,
                MovementType = "PublicOrderSale",
                QuantityBefore = oldStock,
                QuantityDelta = -qty,
                QuantityAfter = newStock,
                ReferenceType = "SparePartsOrder",
                ReferenceId = order.Id,
                ReferenceCode = referenceCode,
                Reason = $"Public website spare parts order {referenceCode}",
                PerformedByUserId = performerId,
                PerformedByUserName = performerName,
                CreatedAt = DateTime.UtcNow
            };
            _dbContext.StockMovements.Add(movement);

            // System Audit Log
            _dbContext.AuditLogs.Add(new AuditLog
            {
                EntityName = "SparePartsOrder",
                EntityId = order.Id,
                Action = $"Public Spare Parts Order {referenceCode} created for part {part.PartNumber} ({part.PartName}), Qty: {qty}",
                PerformedByUserId = performerId ?? 1,
                CreatedAt = DateTime.UtcNow
            });

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            // Emit Persistent Admin Notification (Non-blocking transaction isolation)
            try
            {
                var siteName = company != null ? company.CompanyName : order.CustomerName;
                var notifMsg = $"{referenceCode} — {siteName}";
                await _notificationService.CreateNotificationForAdminsAsync(
                    "NewSparePartsOrder",
                    "NEW SPARE PARTS ORDER",
                    notifMsg,
                    "SparePartsOrder",
                    order.Id,
                    cancellationToken);
            }
            catch
            {
                // Business transaction isolation: notification failure must never rollback SparePartsOrder creation
            }

            var resultDto = new PublicPartsOrderResultDto
            {
                OrderReference = order.OrderReference,
                CreatedAt = order.CreatedAt,
                Status = order.Status.ToString(),
                PaymentStatus = order.PaymentStatus.ToString(),
                PartName = part.PartName,
                PartNumber = part.PartNumber,
                Quantity = qty,
                UnitPrice = unitPrice,
                TotalAmount = totalAmount,
                CustomerName = order.CustomerName,
                DeliveryAddress = order.DeliveryAddress,
                City = order.City,
                Message = "ORDER RECEIVED. Thank you. Your spare parts order has been received. Our team will review your request and contact you regarding confirmation, pricing, payment, and delivery."
            };

            return Result<PublicPartsOrderResultDto>.Success(resultDto);
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result<PublicPartsOrderResultDto>.Failure<PublicPartsOrderResultDto>(
                new Error("SparePartsOrder.CreationFailed", $"Failed to process spare parts order: {ex.Message}"));
        }
    }

    public async Task<Result<IReadOnlyList<SparePartsOrderDto>>> GetAdminSparePartsOrdersAsync(
        string? searchTerm, 
        string? status, 
        string? paymentStatus, 
        CancellationToken cancellationToken = default)
    {
        var query = _dbContext.SparePartsOrders
            .Include(o => o.Items)
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.Trim().ToLower();
            query = query.Where(o =>
                o.OrderReference.ToLower().Contains(term) ||
                o.CustomerName.ToLower().Contains(term) ||
                o.CustomerEmail.ToLower().Contains(term) ||
                o.CustomerPhone.ToLower().Contains(term) ||
                (o.CompanyName != null && o.CompanyName.ToLower().Contains(term)) ||
                o.Items.Any(i => i.PartName.ToLower().Contains(term) || i.PartNumber.ToLower().Contains(term)));
        }

        if (!string.IsNullOrWhiteSpace(status) && Enum.TryParse<SparePartsOrderStatus>(status, true, out var parsedStatus))
        {
            query = query.Where(o => o.Status == parsedStatus);
        }

        if (!string.IsNullOrWhiteSpace(paymentStatus) && Enum.TryParse<SparePartsPaymentStatus>(paymentStatus, true, out var parsedPayStatus))
        {
            query = query.Where(o => o.PaymentStatus == parsedPayStatus);
        }

        var orders = await query
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new SparePartsOrderDto
            {
                Id = o.Id,
                OrderReference = o.OrderReference,
                CreatedAt = o.CreatedAt,
                Source = o.Source,
                CustomerName = o.CustomerName,
                CompanyName = o.CompanyName,
                CustomerPhone = o.CustomerPhone,
                CustomerEmail = o.CustomerEmail,
                DeliveryAddress = o.DeliveryAddress,
                City = o.City,
                Status = o.Status.ToString(),
                PaymentStatus = o.PaymentStatus.ToString(),
                TotalAmount = o.TotalAmount,
                AmountReceived = o.AmountReceived,
                BalanceDue = o.BalanceDue,
                ItemCount = o.Items.Count
            })
            .ToListAsync(cancellationToken);

        IReadOnlyList<SparePartsOrderDto> readonlyOrders = orders;
        return Result<IReadOnlyList<SparePartsOrderDto>>.Success(readonlyOrders);
    }

    public async Task<Result<SparePartsOrderDetailDto>> GetAdminSparePartsOrderByIdAsync(
        long id, 
        CancellationToken cancellationToken = default)
    {
        var order = await _dbContext.SparePartsOrders
            .Include(o => o.Items)
            .Include(o => o.Payments)
            .AsNoTracking()
            .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);

        if (order == null)
        {
            return Result<SparePartsOrderDetailDto>.Failure<SparePartsOrderDetailDto>(
                new Error("SparePartsOrder.NotFound", $"Order with ID {id} was not found."));
        }

        return Result<SparePartsOrderDetailDto>.Success(MapToDetailDto(order));
    }

    public async Task<Result<SparePartsOrderDetailDto>> UpdateSparePartsOrderStatusAsync(
        long id, 
        UpdateSparePartsOrderStatusDto request, 
        CancellationToken cancellationToken = default)
    {
        var performerId = _currentUserService.UserId;
        var performerName = _currentUserService.Username;

        if (performerId == null || string.IsNullOrWhiteSpace(performerName))
        {
            return Result<SparePartsOrderDetailDto>.Failure<SparePartsOrderDetailDto>(
                new Error("Auth.Forbidden", "Authenticated administrative credentials are required to update order status."));
        }

        var order = await _dbContext.SparePartsOrders
            .Include(o => o.Items)
            .Include(o => o.Payments)
            .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);

        if (order == null)
        {
            return Result<SparePartsOrderDetailDto>.Failure<SparePartsOrderDetailDto>(
                new Error("SparePartsOrder.NotFound", $"Order with ID {id} was not found."));
        }

        if (!Enum.TryParse<SparePartsOrderStatus>(request.Status, true, out var newStatus))
        {
            return Result<SparePartsOrderDetailDto>.Failure<SparePartsOrderDetailDto>(
                new Error("SparePartsOrder.InvalidStatus", $"Invalid order status '{request.Status}'."));
        }

        var oldStatus = order.Status;

        using var transaction = await _dbContext.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            order.Status = newStatus;
            if (!string.IsNullOrWhiteSpace(request.AdminNotes))
            {
                order.AdminNotes = request.AdminNotes.Trim();
            }
            order.UpdatedAt = DateTime.UtcNow;

            // Idempotent Cancellation Stock Return: If transitioning to Cancelled from non-cancelled status, restore stock
            if (newStatus == SparePartsOrderStatus.Cancelled && oldStatus != SparePartsOrderStatus.Cancelled)
            {
                foreach (var item in order.Items)
                {
                    // Atomic SQL Stock Restoration
                    await _dbContext.Database.ExecuteSqlRawAsync(
                        "UPDATE `parts` SET `stock_quantity` = `stock_quantity` + {0}, `updated_at` = UTC_TIMESTAMP() WHERE `id` = {1}",
                        new object[] { item.Quantity, item.PartId },
                        cancellationToken);

                    var part = await _dbContext.Parts.FirstOrDefaultAsync(p => p.Id == item.PartId, cancellationToken);
                    if (part != null)
                    {
                        part.StockStatus = part.StockQuantity > 0 ? PartStockStatus.InStock : PartStockStatus.OutOfStock;

                        var returnMovement = new StockMovement
                        {
                            PartId = part.Id,
                            MovementType = "OrderCancellationReturn",
                            QuantityBefore = part.StockQuantity - item.Quantity,
                            QuantityDelta = item.Quantity,
                            QuantityAfter = part.StockQuantity,
                            ReferenceType = "SparePartsOrder",
                            ReferenceId = order.Id,
                            ReferenceCode = order.OrderReference,
                            Reason = $"Restored inventory due to cancellation of Order {order.OrderReference}",
                            PerformedByUserId = performerId,
                            PerformedByUserName = performerName,
                            CreatedAt = DateTime.UtcNow
                        };
                        _dbContext.StockMovements.Add(returnMovement);
                    }
                }
            }

            _dbContext.AuditLogs.Add(new AuditLog
            {
                EntityName = "SparePartsOrder",
                EntityId = order.Id,
                Action = $"Order {order.OrderReference} status updated from {oldStatus} to {newStatus} by {performerName}",
                PerformedByUserId = performerId.Value,
                CreatedAt = DateTime.UtcNow
            });

            await _dbContext.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return Result<SparePartsOrderDetailDto>.Success(MapToDetailDto(order));
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            return Result<SparePartsOrderDetailDto>.Failure<SparePartsOrderDetailDto>(
                new Error("SparePartsOrder.StatusUpdateFailed", $"Failed to update order status: {ex.Message}"));
        }
    }

    public async Task<Result<SparePartsOrderDetailDto>> RecordSparePartsPaymentAsync(
        long id, 
        RecordSparePartsPaymentDto request, 
        CancellationToken cancellationToken = default)
    {
        var performerId = _currentUserService.UserId;
        var performerName = _currentUserService.Username;

        if (performerId == null || string.IsNullOrWhiteSpace(performerName))
        {
            return Result<SparePartsOrderDetailDto>.Failure<SparePartsOrderDetailDto>(
                new Error("Auth.Forbidden", "Authenticated administrative credentials are required to record payments."));
        }

        var order = await _dbContext.SparePartsOrders
            .Include(o => o.Items)
            .Include(o => o.Payments)
            .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);

        if (order == null)
        {
            return Result<SparePartsOrderDetailDto>.Failure<SparePartsOrderDetailDto>(
                new Error("SparePartsOrder.NotFound", $"Order with ID {id} was not found."));
        }

        var payment = new SparePartsOrderPayment
        {
            SparePartsOrderId = order.Id,
            Amount = Math.Round(request.Amount, 2),
            PaymentDate = request.PaymentDate ?? DateTime.UtcNow,
            PaymentMethod = request.PaymentMethod.Trim(),
            PaymentReference = request.PaymentReference?.Trim(),
            Notes = request.Notes?.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.SparePartsOrderPayments.Add(payment);

        order.AmountReceived += payment.Amount;
        order.BalanceDue = Math.Max(0.00m, order.TotalAmount - order.AmountReceived);

        if (order.AmountReceived >= order.TotalAmount)
        {
            order.PaymentStatus = SparePartsPaymentStatus.Paid;
        }
        else if (order.AmountReceived > 0)
        {
            order.PaymentStatus = SparePartsPaymentStatus.PartiallyPaid;
        }

        order.UpdatedAt = DateTime.UtcNow;

        _dbContext.AuditLogs.Add(new AuditLog
        {
            EntityName = "SparePartsOrder",
            EntityId = order.Id,
            Action = $"Recorded payment of AED {payment.Amount:N2} via {payment.PaymentMethod} for Order {order.OrderReference} by {performerName}. Payment status: {order.PaymentStatus}",
            PerformedByUserId = performerId.Value,
            CreatedAt = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);
        return Result<SparePartsOrderDetailDto>.Success(MapToDetailDto(order));
    }

    private static SparePartsOrderDetailDto MapToDetailDto(SparePartsOrder order)
    {
        var firstItem = order.Items.FirstOrDefault();
        var partName = firstItem?.PartName ?? "Spare Part";
        var qty = firstItem?.Quantity ?? 1;

        var messageText = $"New MAGNAVOLT Spare Parts Order\n\nOrder: {order.OrderReference}\nCustomer: {order.CustomerName} ({order.CompanyName ?? "Commercial Client"})\nPhone: {order.CustomerPhone}\nPart: {partName} ({qty}x)\nDelivery: {order.DeliveryAddress}, {order.City}\nStatus: {order.Status}\n\nPlease check Admin ERP for full order details.";
        var waUrl = $"https://wa.me/?text={HttpUtility.UrlEncode(messageText)}";

        return new SparePartsOrderDetailDto
        {
            Id = order.Id,
            OrderReference = order.OrderReference,
            CreatedAt = order.CreatedAt,
            UpdatedAt = order.UpdatedAt,
            Source = order.Source,
            CustomerId = order.CustomerId,
            CompanyId = order.CompanyId,
            CustomerName = order.CustomerName,
            CustomerEmail = order.CustomerEmail,
            CustomerPhone = order.CustomerPhone,
            CompanyName = order.CompanyName,
            DeliveryAddress = order.DeliveryAddress,
            City = order.City,
            DeliveryArea = order.DeliveryArea,
            DeliveryNotes = order.DeliveryNotes,
            Status = order.Status.ToString(),
            PaymentStatus = order.PaymentStatus.ToString(),
            Subtotal = order.Subtotal,
            DiscountAmount = order.DiscountAmount,
            TotalAmount = order.TotalAmount,
            AmountReceived = order.AmountReceived,
            BalanceDue = order.BalanceDue,
            AdminNotes = order.AdminNotes,
            AdminWhatsAppNotificationUrl = waUrl,
            Items = order.Items.Select(i => new SparePartsOrderItemDto
            {
                Id = i.Id,
                PartId = i.PartId,
                PartName = i.PartName,
                PartNumber = i.PartNumber,
                Quantity = i.Quantity,
                UnitPrice = i.UnitPrice,
                LineTotal = i.LineTotal,
                TechnicalSpecifications = i.TechnicalSpecifications
            }).ToList(),
            Payments = order.Payments.OrderByDescending(p => p.PaymentDate).Select(p => new SparePartsOrderPaymentDto
            {
                Id = p.Id,
                Amount = p.Amount,
                PaymentDate = p.PaymentDate,
                PaymentMethod = p.PaymentMethod,
                PaymentReference = p.PaymentReference,
                Notes = p.Notes,
                CreatedAt = p.CreatedAt
            }).ToList()
        };
    }
}
