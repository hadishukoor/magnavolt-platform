using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Equipment;

namespace Magnavolt.Application.Common.Interfaces;

public interface IEquipmentService
{
    Task<Result<List<EquipmentDto>>> GetAllAsync(string? search = null, long? companyId = null, CancellationToken cancellationToken = default);
    Task<Result<EquipmentDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<EquipmentHistoryDto>> GetHistoryAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<EquipmentDto>> CreateAsync(CreateEquipmentDto dto, CancellationToken cancellationToken = default);
    Task<Result<EquipmentDto>> UpdateAsync(long id, UpdateEquipmentDto dto, CancellationToken cancellationToken = default);
    Task<Result<bool>> DeleteAsync(long id, CancellationToken cancellationToken = default);
}
