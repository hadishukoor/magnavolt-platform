using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Company;

namespace Magnavolt.Application.Common.Interfaces;

public interface ICompanySettingsService
{
    Task<Result<CompanySettingsDto>> GetSettingsAsync(CancellationToken cancellationToken = default);
    Task<Result<CompanySettingsDto>> UpdateSettingsAsync(CompanySettingsDto request, CancellationToken cancellationToken = default);
}
