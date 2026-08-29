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
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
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

    // Ensure invoices customer_id and company_id columns exist
    try
    {
        dbContext.Database.ExecuteSqlRaw(@"
            ALTER TABLE `invoices` 
            ADD COLUMN `customer_id` BIGINT NULL,
            ADD COLUMN `company_id` BIGINT NULL;
        ");
    }
    catch { /* Columns already exist */ }

    // Ensure financial tables exist
    dbContext.Database.ExecuteSqlRaw(@"
        CREATE TABLE IF NOT EXISTS `financial_opening_balances` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `customer_id` BIGINT NULL,
            `company_id` BIGINT NULL,
            `effective_date` DATETIME NOT NULL,
            `balance_type` VARCHAR(20) NOT NULL,
            `amount` DECIMAL(12,2) NOT NULL,
            `currency_code` VARCHAR(3) NOT NULL DEFAULT 'AED',
            `description` VARCHAR(250) NOT NULL,
            `reference` VARCHAR(100) NULL,
            `notes` TEXT NULL,
            `created_by_user_id` BIGINT NULL,
            `created_by_name` VARCHAR(100) NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            KEY `IX_fob_customer_id` (`customer_id`),
            KEY `IX_fob_company_id` (`company_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS `credit_notes` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `credit_note_number` VARCHAR(25) NOT NULL,
            `customer_id` BIGINT NULL,
            `company_id` BIGINT NULL,
            `invoice_id` BIGINT NULL,
            `credit_note_date` DATETIME NOT NULL,
            `status` VARCHAR(20) NOT NULL DEFAULT 'Approved',
            `reason` VARCHAR(500) NOT NULL,
            `currency_code` VARCHAR(3) NOT NULL DEFAULT 'AED',
            `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `is_vat_applied` TINYINT(1) NOT NULL DEFAULT 0,
            `vat_rate` DECIMAL(5,2) NOT NULL DEFAULT 5.00,
            `vat_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `total_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `allocated_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `remaining_balance` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `customer_name_snapshot` VARCHAR(200) NULL,
            `company_name_snapshot` VARCHAR(200) NULL,
            `customer_trn_snapshot` VARCHAR(50) NULL,
            `notes` TEXT NULL,
            `created_by_user_id` BIGINT NULL,
            `created_by_name` VARCHAR(100) NULL,
            `approved_by_user_id` BIGINT NULL,
            `approved_by_name` VARCHAR(100) NULL,
            `approved_at` DATETIME NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            UNIQUE KEY `UX_credit_notes_number` (`credit_note_number`),
            KEY `IX_credit_notes_customer_id` (`customer_id`),
            KEY `IX_credit_notes_company_id` (`company_id`),
            KEY `IX_credit_notes_invoice_id` (`invoice_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS `credit_note_items` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `credit_note_id` BIGINT NOT NULL,
            `description` VARCHAR(500) NOT NULL,
            `quantity` INT NOT NULL DEFAULT 1,
            `unit_price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `total_price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            PRIMARY KEY (`id`),
            KEY `IX_credit_note_items_credit_note_id` (`credit_note_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS `debit_notes` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `debit_note_number` VARCHAR(25) NOT NULL,
            `customer_id` BIGINT NULL,
            `company_id` BIGINT NULL,
            `invoice_id` BIGINT NULL,
            `debit_note_date` DATETIME NOT NULL,
            `due_date` DATETIME NOT NULL,
            `status` VARCHAR(20) NOT NULL DEFAULT 'Issued',
            `reason` VARCHAR(500) NOT NULL,
            `currency_code` VARCHAR(3) NOT NULL DEFAULT 'AED',
            `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `is_vat_applied` TINYINT(1) NOT NULL DEFAULT 0,
            `vat_rate` DECIMAL(5,2) NOT NULL DEFAULT 5.00,
            `vat_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `total_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `amount_paid` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `balance_due` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `customer_name_snapshot` VARCHAR(200) NULL,
            `company_name_snapshot` VARCHAR(200) NULL,
            `customer_trn_snapshot` VARCHAR(50) NULL,
            `notes` TEXT NULL,
            `created_by_user_id` BIGINT NULL,
            `created_by_name` VARCHAR(100) NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            UNIQUE KEY `UX_debit_notes_number` (`debit_note_number`),
            KEY `IX_debit_notes_customer_id` (`customer_id`),
            KEY `IX_debit_notes_company_id` (`company_id`),
            KEY `IX_debit_notes_invoice_id` (`invoice_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS `debit_note_items` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `debit_note_id` BIGINT NOT NULL,
            `description` VARCHAR(500) NOT NULL,
            `quantity` INT NOT NULL DEFAULT 1,
            `unit_price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `total_price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            PRIMARY KEY (`id`),
            KEY `IX_debit_note_items_debit_note_id` (`debit_note_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS `financial_write_offs` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `reference_number` VARCHAR(25) NOT NULL,
            `customer_id` BIGINT NULL,
            `company_id` BIGINT NULL,
            `invoice_id` BIGINT NOT NULL,
            `amount` DECIMAL(12,2) NOT NULL,
            `reason` VARCHAR(500) NOT NULL,
            `written_off_at` DATETIME NOT NULL,
            `authorized_by_user_id` BIGINT NOT NULL,
            `authorized_by_name` VARCHAR(100) NULL,
            `notes` TEXT NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            UNIQUE KEY `UX_fwo_reference` (`reference_number`),
            KEY `IX_fwo_customer_id` (`customer_id`),
            KEY `IX_fwo_company_id` (`company_id`),
            KEY `IX_fwo_invoice_id` (`invoice_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS `customer_advance_payments` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `receipt_number` VARCHAR(25) NOT NULL,
            `customer_id` BIGINT NULL,
            `company_id` BIGINT NULL,
            `amount` DECIMAL(12,2) NOT NULL,
            `allocated_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
            `unallocated_balance` DECIMAL(12,2) NOT NULL,
            `payment_date` DATETIME NOT NULL,
            `payment_method` VARCHAR(50) NOT NULL DEFAULT 'Bank Transfer',
            `payment_reference` VARCHAR(100) NULL,
            `notes` TEXT NULL,
            `created_by_user_id` BIGINT NULL,
            `created_by_name` VARCHAR(100) NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            UNIQUE KEY `UX_cap_receipt_number` (`receipt_number`),
            KEY `IX_cap_customer_id` (`customer_id`),
            KEY `IX_cap_company_id` (`company_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS `payment_allocations` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `customer_advance_payment_id` BIGINT NULL,
            `invoice_payment_id` BIGINT NULL,
            `credit_note_id` BIGINT NULL,
            `invoice_id` BIGINT NOT NULL,
            `allocated_amount` DECIMAL(12,2) NOT NULL,
            `allocated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `allocated_by_user_id` BIGINT NULL,
            `allocated_by_name` VARCHAR(100) NULL,
            `notes` VARCHAR(500) NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            KEY `IX_pa_cap_id` (`customer_advance_payment_id`),
            KEY `IX_pa_credit_note_id` (`credit_note_id`),
            KEY `IX_pa_invoice_id` (`invoice_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS `financial_adjustments` (
            `id` BIGINT NOT NULL AUTO_INCREMENT,
            `reference_number` VARCHAR(25) NOT NULL,
            `customer_id` BIGINT NULL,
            `company_id` BIGINT NULL,
            `adjustment_type` VARCHAR(20) NOT NULL,
            `amount` DECIMAL(12,2) NOT NULL,
            `effective_date` DATETIME NOT NULL,
            `reason` VARCHAR(500) NOT NULL,
            `description` VARCHAR(500) NOT NULL,
            `created_by_user_id` BIGINT NULL,
            `created_by_name` VARCHAR(100) NULL,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            UNIQUE KEY `UX_fa_reference` (`reference_number`),
            KEY `IX_fa_customer_id` (`customer_id`),
            KEY `IX_fa_company_id` (`company_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");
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
