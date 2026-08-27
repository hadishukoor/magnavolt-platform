using Magnavolt.Core.Entities;

namespace Magnavolt.Application.Common.Interfaces;

public interface IJwtTokenGenerator
{
    (string Token, DateTime ExpiresAt) GenerateToken(User user, string? sessionId = null);
}
