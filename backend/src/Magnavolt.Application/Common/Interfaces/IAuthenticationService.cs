using Magnavolt.Application.Authentication;
using Magnavolt.Application.Common.Models;

namespace Magnavolt.Application.Common.Interfaces;

public interface IAuthenticationService
{
    Task<Result<AuthResponse>> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);
}
