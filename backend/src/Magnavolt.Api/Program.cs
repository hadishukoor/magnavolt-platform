using Microsoft.EntityFrameworkCore;
using Magnavolt.Api.Middleware;
using Magnavolt.Application;
using Magnavolt.Infrastructure;
using Magnavolt.Infrastructure.Data;

var builder = WebApplication.CreateBuilder(args);

// Register Layered Dependency Injection Modules, CORS & Controllers
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("RequireAdmin", policy => policy.RequireRole("Admin"));
    options.AddPolicy("RequireTechnician", policy => policy.RequireRole("Technician"));
    options.AddPolicy("RequireTechnicianOrAdmin", policy => policy.RequireRole("Admin", "Technician"));
});
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });
builder.Services.AddSignalR();

var app = builder.Build();

// Initialize database schema safely
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<MagnavoltDbContext>();
    if (app.Environment.IsDevelopment() && builder.Configuration.GetValue<bool>("ResetDatabaseOnStartup", false))
    {
        dbContext.Database.EnsureDeleted();
    }

    // Ensure standard EF Core __EFMigrationsHistory table exists
    dbContext.Database.ExecuteSqlRaw(@"
        CREATE TABLE IF NOT EXISTS `__EFMigrationsHistory` (
            `MigrationId` varchar(150) CHARACTER SET utf8mb4 NOT NULL,
            `ProductVersion` varchar(32) CHARACTER SET utf8mb4 NOT NULL,
            PRIMARY KEY (`MigrationId`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    var pastMigrations = new[]
    {
        "20260806183807_InitialCreate",
        "20260806185307_SeedInitialData",
        "20260807152043_UpdateAdminPasswordHash",
        "20260807155521_RemoveVatFields",
        "20260807161835_Stage2FSparePartsRefactor",
        "20260807163118_AddStaffAssignmentAndRemarks",
        "20260808201528_AddDynamicDocumentFieldsV2",
        "20260811073412_AddServiceRequestDiagnosisAndInvoicePaymentFields",
        "20260811090356_AddInvoicePaymentEntityAndInvoiceStatusPartiallyPaid",
        "20260815142753_AddPhase2CommercialWorkflowAndSecuritySchema",
        "20260817142018_AddPhoneServiceRequestIntakeSnapshotFields",
        "20260823190032_AddServiceRequestLocationAndAuditFields",
        "20260823230518_AddCustomerLocationsTable"
    };

    foreach (var mig in pastMigrations)
    {
        try
        {
            dbContext.Database.ExecuteSqlRaw(@"
                INSERT IGNORE INTO `__EFMigrationsHistory` (`MigrationId`, `ProductVersion`)
                VALUES ({0}, '10.0.10');
            ", mig);
        }
        catch { }
    }

    // Apply pending Entity Framework Core migrations automatically
    dbContext.Database.Migrate();

    // Ensure stock_movements table exists for existing databases
    dbContext.Database.ExecuteSqlRaw(@"
        CREATE TABLE IF NOT EXISTS `stock_movements` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `part_id` BIGINT NOT NULL,
            `movement_type` VARCHAR(50) NOT NULL,
            `quantity_before` INT NOT NULL,
            `quantity_delta` INT NOT NULL,
            `quantity_after` INT NOT NULL,
            `reference_type` VARCHAR(50) NULL,
            `reference_id` BIGINT NULL,
            `reference_code` VARCHAR(50) NULL,
            `reason` VARCHAR(255) NOT NULL,
            `notes` TEXT NULL,
            `performed_by_user_id` BIGINT NULL,
            `performed_by_user_name` VARCHAR(100) NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            KEY `IX_stock_movements_part_id` (`part_id`),
            KEY `IX_stock_movements_created_at` (`created_at`),
            KEY `IX_stock_movements_movement_type` (`movement_type`),
            KEY `IX_stock_movements_reference_code` (`reference_code`),
            CONSTRAINT `FK_stock_movements_parts_part_id` FOREIGN KEY (`part_id`) REFERENCES `parts` (`id`) ON DELETE RESTRICT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // Ensure UNIQUE index on invoices.service_request_id to prevent duplicate invoices per service request
    try
    {
        dbContext.Database.ExecuteSqlRaw(@"
            CREATE UNIQUE INDEX `UX_invoices_service_request_id` 
            ON `invoices` (`service_request_id`);
        ");
    }
    catch { /* Index already exists or managed by EF Core */ }
}

// Configure Middleware Pipeline
app.UseMiddleware<GlobalExceptionMiddleware>();
app.UseCors("AllowAll");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHub<Magnavolt.Api.Hubs.NotificationHub>("/hubs/notifications");
app.MapGet("/", () => "MAGNAVOLT API Host Running");

app.Run();
