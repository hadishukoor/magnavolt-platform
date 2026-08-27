using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Authentication;

public class JwtTokenGenerator : IJwtTokenGenerator
{
    private readonly IConfiguration _configuration;

    public JwtTokenGenerator(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public (string Token, DateTime ExpiresAt) GenerateToken(User user, string? sessionId = null)
    {
        var secretKey = _configuration["JwtSettings:Secret"] 
            ?? "Magnavolt_Development_Super_Secret_Key_2026_Minimum_32_Bytes_Long!";
        var issuer = _configuration["JwtSettings:Issuer"] ?? "MagnavoltPlatform";
        var audience = _configuration["JwtSettings:Audience"] ?? "MagnavoltClients";
        var expiryMinutes = double.TryParse(_configuration["JwtSettings:AccessTokenExpiryMinutes"] ?? _configuration["JwtSettings:ExpiryMinutes"], out var minutes) ? minutes : 15;

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var expiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes);

        var claimsList = new List<Claim>
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Name, user.Username),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        if (!string.IsNullOrWhiteSpace(sessionId))
        {
            claimsList.Add(new Claim("sessionId", sessionId.Trim()));
        }

        if (user.StaffMemberId.HasValue)
        {
            claimsList.Add(new Claim("staffId", user.StaffMemberId.Value.ToString()));
            claimsList.Add(new Claim("staffMemberId", user.StaffMemberId.Value.ToString()));
        }

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claimsList),
            Expires = expiresAt,
            Issuer = issuer,
            Audience = audience,
            SigningCredentials = credentials
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        var token = tokenHandler.CreateToken(tokenDescriptor);

        return (tokenHandler.WriteToken(token), expiresAt);
    }
}
