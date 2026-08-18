using Magnavolt.Application.Common.Models;
using Magnavolt.Application.QuickFix;

namespace Magnavolt.Application.Common.Interfaces;

public interface IQuickFixService
{
    Task<Result<QuickFixResultDto>> CreateQuickFixAsync(QuickFixRequestDto request, CancellationToken cancellationToken = default);
}
