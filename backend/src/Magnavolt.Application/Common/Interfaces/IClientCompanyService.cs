using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Companies;

namespace Magnavolt.Application.Common.Interfaces;

public interface IClientCompanyService
{
    Task<Result<List<ClientCompanyDto>>> GetAllAsync(string? search = null, string? filter = null, CancellationToken cancellationToken = default);
    Task<Result<ClientCompanyDto>> GetByIdAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<CorporateAccountProfileDto>> GetProfileAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<ClientCompanyDto>> CreateAsync(CreateClientCompanyDto dto, CancellationToken cancellationToken = default);
    Task<Result<ClientCompanyDto>> UpdateAsync(long id, UpdateClientCompanyDto dto, CancellationToken cancellationToken = default);
    Task<Result<bool>> DeleteAsync(long id, CancellationToken cancellationToken = default);
}
