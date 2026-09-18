using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using Magnavolt.Application.Common.Interfaces;
using Magnavolt.Infrastructure.Authentication;
using Magnavolt.Infrastructure.Data;
using Magnavolt.Infrastructure.Services;

namespace Magnavolt.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        // 1. Register DbContext
        var connectionString = configuration.GetConnectionString("DefaultConnection");
        var isDevelopment = string.Equals(Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT"), "Development", StringComparison.OrdinalIgnoreCase);

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            if (isDevelopment)
            {
                connectionString = "Server=localhost;Port=3306;Database=magnavolt_db;User=root;Password=;";
            }
            else
            {
                throw new InvalidOperationException(
                    "FATAL DATABASE CONFIGURATION: ConnectionStrings:DefaultConnection is missing or empty. A valid production database connection string must be supplied via environment variables or configuration.");
            }
        }
        else if (!isDevelopment && (connectionString.Contains("User=root", StringComparison.OrdinalIgnoreCase) || connectionString.Contains("Password=;", StringComparison.OrdinalIgnoreCase)))
        {
            throw new InvalidOperationException(
                "FATAL DATABASE CONFIGURATION: In non-development environments, the database connection must not use the unauthenticated 'root' default credential.");
        }

        services.AddDbContext<MagnavoltDbContext>(options =>
            options.UseMySql(connectionString, new MySqlServerVersion(new Version(8, 0, 36))));

        // 2. Register Authentication Services
        services.AddHttpContextAccessor();
        services.AddScoped<ICurrentUserService, CurrentUserService>();
        services.AddSingleton<IPasswordHasher, PasswordHasher>();
        services.AddSingleton<IJwtTokenGenerator, JwtTokenGenerator>();
        services.AddScoped<IAuthenticationService, AuthenticationService>();

        // 3. Register QuestPDF License & Unicode Fonts
        QuestPDF.Settings.License = QuestPDF.Infrastructure.LicenseType.Community;
        Magnavolt.Infrastructure.Pdf.PdfFontInitializer.InitializeFonts();

        // 4. Register Domain Module Services
        services.AddScoped<IDocumentSequenceService, DocumentSequenceService>();
        services.AddScoped<IServiceRequestService, ServiceRequestService>();
        services.AddScoped<IQuotationService, QuotationService>();
        services.AddScoped<IInvoiceService, InvoiceService>();
        services.AddScoped<IPartService, PartService>();
        services.AddScoped<IStaffService, StaffService>();
        services.AddScoped<IPdfService, Magnavolt.Infrastructure.Pdf.PdfService>();
        services.AddScoped<IEmailService, Magnavolt.Infrastructure.Notifications.EmailService>();
        services.AddScoped<IWhatsAppUrlService, Magnavolt.Infrastructure.Notifications.WhatsAppUrlService>();
        services.AddScoped<IPublicWebsiteService, PublicWebsiteService>();
        services.AddScoped<IDashboardService, DashboardService>();
        services.AddScoped<ICompanySettingsService, CompanySettingsService>();
        services.AddScoped<ISparePartsOrderService, SparePartsOrderService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IQuickFixService, QuickFixService>();
        services.AddScoped<ICustomerService, CustomerService>();
        services.AddScoped<IEquipmentService, EquipmentService>();
        services.AddScoped<IClientCompanyService, ClientCompanyService>();
        services.AddScoped<IFinancialService, FinancialService>();

        // 4. Configure JWT Bearer Authentication
        var secretKey = configuration["JwtSettings:Secret"]
            ?? "Magnavolt_Development_Super_Secret_Key_2026_Minimum_32_Bytes_Long!";
        var issuer = configuration["JwtSettings:Issuer"] ?? "MagnavoltPlatform";
        var audience = configuration["JwtSettings:Audience"] ?? "MagnavoltClients";

        services.AddAuthentication(defaultScheme: JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = issuer,
                    ValidAudience = audience,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
                };
            });

        return services;
    }
}
