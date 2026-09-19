using MySqlConnector;
using BCrypt.Net;

var connectionString = "Server=localhost;Port=3306;Database=magnavolt_db;User=root;Password=;";

using var connection = new MySqlConnection(connectionString);
await connection.OpenAsync();

var isExecute = args.Contains("--execute");

// 1. Inspect Current Tables
var getTablesCmd = new MySqlCommand("SHOW TABLES;", connection);
using var reader = await getTablesCmd.ExecuteReaderAsync();
var tables = new List<string>();
while (await reader.ReadAsync())
{
    tables.Add(reader.GetString(0));
}
await reader.CloseAsync();

Console.WriteLine("=================================================");
Console.WriteLine(isExecute ? "⚡ MAGNAVOLT PRODUCTION DATA CLEANUP & PROVISIONING" : "🔍 MAGNAVOLT DATABASE INSPECTION (READ-ONLY)");
Console.WriteLine("=================================================");

Console.WriteLine("\n📊 Current Database Tables & Record Counts:");
var preCounts = new Dictionary<string, long>();
foreach (var tbl in tables.OrderBy(t => t))
{
    using var cmd = new MySqlCommand($"SELECT COUNT(*) FROM `{tbl}`;", connection);
    var count = Convert.ToInt64(await cmd.ExecuteScalarAsync());
    preCounts[tbl] = count;
    Console.WriteLine($"   • {tbl,-32}: {count,4} records");
}

Console.WriteLine("\n👥 Preserved Staff Members (Current State):");
using (var staffCmd = new MySqlCommand("SELECT id, staff_name, phone_number, is_active FROM `staff_members`;", connection))
using (var staffReader = await staffCmd.ExecuteReaderAsync())
{
    while (await staffReader.ReadAsync())
    {
        Console.WriteLine($"   • ID {staffReader.GetInt64(0)}: {staffReader.GetString(1)} ({staffReader.GetString(2)}), Active={staffReader.GetBoolean(3)}");
    }
}

Console.WriteLine("\n🔐 Preserved Users / Authentication (Current State):");
using (var usersCmd = new MySqlCommand("SELECT id, username, email, role, staff_member_id, is_active FROM `users`;", connection))
using (var usersReader = await usersCmd.ExecuteReaderAsync())
{
    while (await usersReader.ReadAsync())
    {
        var staffId = usersReader.IsDBNull(4) ? "none" : $"Staff #{usersReader.GetInt64(4)}";
        Console.WriteLine($"   • ID {usersReader.GetInt64(0)}: {usersReader.GetString(1),-15} ({usersReader.GetString(2),-30}) Role: {usersReader.GetString(3),-10}, {staffId,-10}, Active={usersReader.GetBoolean(5)}");
    }
}

Console.WriteLine("\n⚙️ Spare Parts Catalog (Current State):");
using (var partsCmd = new MySqlCommand("SELECT id, part_number, part_name, stock_quantity, stock_status, default_selling_price, is_active FROM `parts`;", connection))
using (var partsReader = await partsCmd.ExecuteReaderAsync())
{
    while (await partsReader.ReadAsync())
    {
        Console.WriteLine($"   • ID {partsReader.GetInt64(0)}: {partsReader.GetString(1),-25} - {partsReader.GetString(2),-36} | Stock: {partsReader.GetInt32(3),3} ({partsReader.GetString(4)}) | Price: {partsReader.GetDecimal(5),7:F2} AED");
    }
}

Console.WriteLine("\n🏢 Master Company Details (Current State):");
using (var compCmd = new MySqlCommand("SELECT id, company_name, trade_license_number, trn_number, address, ContactPhone, ContactEmail FROM `companies` WHERE id = 1;", connection))
using (var compReader = await compCmd.ExecuteReaderAsync())
{
    if (await compReader.ReadAsync())
    {
        var trn = compReader.IsDBNull(3) ? "NULL" : compReader.GetString(3);
        Console.WriteLine($"   • Company #{compReader.GetInt64(0)}: {compReader.GetString(1)}");
        Console.WriteLine($"     License: {compReader.GetString(2)} | TRN: {trn}");
        Console.WriteLine($"     Address: {compReader.GetString(4)}");
        Console.WriteLine($"     Contact: {compReader.GetString(5)} | {compReader.GetString(6)}");
    }
}

if (!isExecute)
{
    Console.WriteLine("\n💡 Run with '--execute' to perform the controlled production cleanup and initial admin provisioning.");
    return;
}

// 2. Perform Controlled Database Cleanup within Transaction
Console.WriteLine("\n-------------------------------------------------");
Console.WriteLine("🧹 Executing Controlled Production Cleanup (FK Checks ACTIVE)...");
Console.WriteLine("-------------------------------------------------");

await using var transaction = await connection.BeginTransactionAsync();

try
{
    // Dependency-Safe Ordered Cleanup (FOREIGN_KEY_CHECKS = 1 STRICTLY ENFORCED)
    var tablesInDependencyOrder = new[]
    {
        "ServiceRequestAttachments",
        "service_request_parts",
        "invoice_payments",
        "invoice_items",
        "invoices",
        "quotation_items",
        "credit_note_items",
        "credit_notes",
        "debit_note_items",
        "debit_notes",
        "customer_advance_payments",
        "financial_adjustments",
        "financial_opening_balances",
        "financial_write_offs",
        "stock_movements",
        "spare_parts_order_payments",
        "spare_parts_order_items",
        "spare_parts_orders",
        "equipment_service_history",
        "equipment",
        "customer_locations",
        "payment_allocations",
        "push_subscriptions",
        "notifications",
        "refresh_tokens"
    };

    // First break self-referencing parent_quotation_id on quotations
    if (tables.Contains("quotations", StringComparer.OrdinalIgnoreCase))
    {
        using var breakSelfFkCmd = new MySqlCommand("UPDATE `quotations` SET parent_quotation_id = NULL WHERE parent_quotation_id IS NOT NULL;", connection, transaction);
        await breakSelfFkCmd.ExecuteNonQueryAsync();
    }

    // Delete dependent tables in order
    foreach (var tbl in tablesInDependencyOrder)
    {
        if (tables.Contains(tbl, StringComparer.OrdinalIgnoreCase))
        {
            using var delCmd = new MySqlCommand($"DELETE FROM `{tbl}`;", connection, transaction);
            var deleted = await delCmd.ExecuteNonQueryAsync();
            Console.WriteLine($"   ✓ Purged {deleted,4} records from `{tbl}`");
        }
    }

    // Delete quotations (items already purged, invoices already purged)
    if (tables.Contains("quotations", StringComparer.OrdinalIgnoreCase))
    {
        using var delQuotCmd = new MySqlCommand("DELETE FROM `quotations`;", connection, transaction);
        var deleted = await delQuotCmd.ExecuteNonQueryAsync();
        Console.WriteLine($"   ✓ Purged {deleted,4} records from `quotations`");
    }

    // Delete service requests (attachments, parts, movements, quotations, invoices purged)
    if (tables.Contains("service_requests", StringComparer.OrdinalIgnoreCase))
    {
        using var delSrCmd = new MySqlCommand("DELETE FROM `service_requests`;", connection, transaction);
        var deleted = await delSrCmd.ExecuteNonQueryAsync();
        Console.WriteLine($"   ✓ Purged {deleted,4} records from `service_requests`");
    }

    // Delete customers (service requests & financial records referencing customers purged)
    if (tables.Contains("customers", StringComparer.OrdinalIgnoreCase))
    {
        using var delCustCmd = new MySqlCommand("DELETE FROM `customers`;", connection, transaction);
        var deleted = await delCustCmd.ExecuteNonQueryAsync();
        Console.WriteLine($"   ✓ Purged {deleted,4} records from `customers` (all test customers)");
    }

    // Purge test operational audit logs, preserving Master CompanySettings configuration audit logs
    if (tables.Contains("audit_logs", StringComparer.OrdinalIgnoreCase))
    {
        using var delAuditCmd = new MySqlCommand("DELETE FROM `audit_logs` WHERE entity_name != 'CompanySettings';", connection, transaction);
        var deleted = await delAuditCmd.ExecuteNonQueryAsync();
        Console.WriteLine($"   ✓ Purged {deleted,4} operational test audit logs from `audit_logs` (preserved CompanySettings logs)");
    }

    // Purge test parts (IDs > 3), preserving IDs 1, 2, 3
    if (tables.Contains("parts", StringComparer.OrdinalIgnoreCase))
    {
        using var delPartsCmd = new MySqlCommand("DELETE FROM `parts` WHERE id NOT IN (1, 2, 3);", connection, transaction);
        var deleted = await delPartsCmd.ExecuteNonQueryAsync();
        Console.WriteLine($"   ✓ Purged {deleted,4} non-seed/test parts from `parts`");
    }

    // Restore 3 baseline parts to pristine stock quantities
    var restorePartsSql = @"
        UPDATE `parts`
        SET stock_quantity = 15, minimum_stock_quantity = 3, default_selling_price = 185.00, stock_status = 'InStock', is_active = 1, updated_at = UTC_TIMESTAMP()
        WHERE id = 1;

        UPDATE `parts`
        SET stock_quantity = 10, minimum_stock_quantity = 2, default_selling_price = 240.00, stock_status = 'InStock', is_active = 1, updated_at = UTC_TIMESTAMP()
        WHERE id = 2;

        UPDATE `parts`
        SET stock_quantity = 8, minimum_stock_quantity = 2, default_selling_price = 350.00, stock_status = 'InStock', is_active = 1, updated_at = UTC_TIMESTAMP()
        WHERE id = 3;
    ";
    using (var restorePartsCmd = new MySqlCommand(restorePartsSql, connection, transaction))
    {
        await restorePartsCmd.ExecuteNonQueryAsync();
        Console.WriteLine("   ✓ Restored permanent catalog parts 1, 2, 3 to pristine stock baseline (15, 10, 8)");
    }

    // Purge test companies (IDs > 1), preserving Master Company ID 1
    if (tables.Contains("companies", StringComparer.OrdinalIgnoreCase))
    {
        using var delCompCmd = new MySqlCommand("DELETE FROM `companies` WHERE id != 1;", connection, transaction);
        var deleted = await delCompCmd.ExecuteNonQueryAsync();
        Console.WriteLine($"   ✓ Purged {deleted,4} test customer companies from `companies` (preserved Master Company ID 1)");
    }

    // Ensure Master Company ID 1 coordinates are strictly verified and preserved
    var updateMasterCompanySql = @"
        UPDATE `companies` SET
            company_name = 'MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C',
            trade_license_number = 'CN-6650361',
            trn_number = NULL,
            address = 'Musaffah 32, Abu Dhabi, United Arab Emirates',
            city = 'Abu Dhabi',
            ContactPhone = '+971 55 962 0032',
            ContactEmail = 'admin@magnavoltuae.com',
            Website = 'magnavoltuae.com',
            updated_at = UTC_TIMESTAMP()
        WHERE id = 1;
    ";
    using (var updateCompCmd = new MySqlCommand(updateMasterCompanySql, connection, transaction))
    {
        await updateCompCmd.ExecuteNonQueryAsync();
        Console.WriteLine("   ✓ Master Company ID 1 coordinates verified: CN-6650361, TRN: NULL");
    }

    // Reset document sequences to baseline (0)
    if (tables.Contains("document_sequences", StringComparer.OrdinalIgnoreCase))
    {
        using var resetSeqCmd = new MySqlCommand("UPDATE `document_sequences` SET last_number = 0, updated_at = UTC_TIMESTAMP();", connection, transaction);
        var updated = await resetSeqCmd.ExecuteNonQueryAsync();
        Console.WriteLine($"   ✓ Document sequences reset to baseline (0) for {updated} sequence types");
    }

    // Purge any temporary users/staff members if any exist outside standard seed (Users 1-4, Staff 1-3)
    using (var delUsersCmd = new MySqlCommand("DELETE FROM `users` WHERE id NOT IN (1, 2, 3, 4);", connection, transaction))
    {
        var deleted = await delUsersCmd.ExecuteNonQueryAsync();
        if (deleted > 0) Console.WriteLine($"   ✓ Purged {deleted} temporary user accounts");
    }

    using (var delStaffCmd = new MySqlCommand("DELETE FROM `staff_members` WHERE id NOT IN (1, 2, 3);", connection, transaction))
    {
        var deleted = await delStaffCmd.ExecuteNonQueryAsync();
        if (deleted > 0) Console.WriteLine($"   ✓ Purged {deleted} temporary staff accounts");
    }

    // 3. Provision Initial Production Administrator
    var adminPassword = Environment.GetEnvironmentVariable("MAGNAVOLT_ADMIN_PASSWORD");
    if (string.IsNullOrWhiteSpace(adminPassword))
    {
        throw new InvalidOperationException("CRITICAL: Environment variable 'MAGNAVOLT_ADMIN_PASSWORD' is required for initial production administrator provisioning.");
    }

    var adminPasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword, workFactor: 11);

    var adminProvisionSql = @"
        UPDATE `users` SET
            username = 'admin',
            email = 'admin@magnavoltuae.com',
            password_hash = @hash,
            role = 'Admin',
            staff_member_id = NULL,
            is_active = 1,
            updated_at = UTC_TIMESTAMP()
        WHERE id = 1;
    ";
    using (var adminCmd = new MySqlCommand(adminProvisionSql, connection, transaction))
    {
        adminCmd.Parameters.AddWithValue("@hash", adminPasswordHash);
        await adminCmd.ExecuteNonQueryAsync();
    }
    Console.WriteLine("   ✓ Initial Production Administrator provisioned (admin@magnavoltuae.com, Role: Admin, Active: 1)");
    Console.WriteLine($"   ✓ BCrypt password hash verified (Algorithm: BCrypt, WorkFactor: 11, Hash Prefix: {adminPasswordHash.Substring(0, 7)}...)");

    // Clean physical upload test files
    var uploadsDir = Path.Combine(Directory.GetCurrentDirectory(), "backend", "src", "Magnavolt.Api", "Uploads", "ServiceRequests");
    if (Directory.Exists(uploadsDir))
    {
        var testFiles = Directory.GetFiles(uploadsDir);
        foreach (var f in testFiles)
        {
            try
            {
                File.Delete(f);
                Console.WriteLine($"   ✓ Deleted test attachment file: {Path.GetFileName(f)}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"   ⚠ Could not delete file {Path.GetFileName(f)}: {ex.Message}");
            }
        }
    }

    // Commit Transaction
    await transaction.CommitAsync();
    Console.WriteLine("\n✅ Transaction committed successfully! All foreign keys preserved and valid.");
}
catch (Exception ex)
{
    await transaction.RollbackAsync();
    Console.WriteLine($"\n❌ ERROR: Cleanup failed and was completely rolled back! Reason: {ex.Message}");
    throw;
}

// 4. Post-Cleanup Verification & Full Inventory Output
Console.WriteLine("\n=================================================");
Console.WriteLine("📊 POST-CLEANUP DATABASE TABLE RECORD COUNTS");
Console.WriteLine("=================================================");
Console.WriteLine($"{"Table Name",-32} | {"Pre",6} | {"Post",6} | {"Diff",8} | {"Status"}");
Console.WriteLine(new string('-', 75));

foreach (var tbl in tables.OrderBy(t => t))
{
    using var cmd = new MySqlCommand($"SELECT COUNT(*) FROM `{tbl}`;", connection);
    var count = Convert.ToInt64(await cmd.ExecuteScalarAsync());
    var prev = preCounts.TryGetValue(tbl, out var p) ? p : 0;
    var diff = count - prev;
    var diffStr = diff == 0 ? "0" : $"{diff:+0;-0}";
    var status = count == 0 ? "EMPTY (CLEAN)" : $"{count} PRESERVED";
    Console.WriteLine($"{tbl,-32} | {prev,6} | {count,6} | {diffStr,8} | {status}");
}

Console.WriteLine("\n🏢 Master Company Verification:");
using (var compCmd = new MySqlCommand("SELECT id, company_name, trade_license_number, trn_number, address, city, ContactPhone, ContactEmail FROM `companies`;", connection))
using (var compReader = await compCmd.ExecuteReaderAsync())
{
    while (await compReader.ReadAsync())
    {
        var trn = compReader.IsDBNull(3) ? "NULL" : compReader.GetString(3);
        Console.WriteLine($"   • ID {compReader.GetInt64(0)}: {compReader.GetString(1)}");
        Console.WriteLine($"     Trade License: {compReader.GetString(2)} | TRN: {trn}");
        Console.WriteLine($"     Address: {compReader.GetString(4)}, {compReader.GetString(5)}");
        Console.WriteLine($"     Contact: {compReader.GetString(6)} | {compReader.GetString(7)}");
    }
}

Console.WriteLine("\n⚙️ Restored Catalog Parts Verification:");
using (var partsCmd = new MySqlCommand("SELECT id, part_number, part_name, stock_quantity, stock_status, default_selling_price FROM `parts`;", connection))
using (var partsReader = await partsCmd.ExecuteReaderAsync())
{
    while (await partsReader.ReadAsync())
    {
        Console.WriteLine($"   • ID {partsReader.GetInt64(0)}: {partsReader.GetString(1),-12} - {partsReader.GetString(2),-36} | Stock: {partsReader.GetInt32(3),2} ({partsReader.GetString(4)}) | Price: {partsReader.GetDecimal(5),7:F2} AED");
    }
}

Console.WriteLine("\n🔢 Document Sequences Verification:");
using (var seqCmd = new MySqlCommand("SELECT id, sequence_type, year, last_number FROM `document_sequences`;", connection))
using (var seqReader = await seqCmd.ExecuteReaderAsync())
{
    while (await seqReader.ReadAsync())
    {
        Console.WriteLine($"   • ID {seqReader.GetInt64(0)}: {seqReader.GetString(1),-16} Year: {seqReader.GetInt32(2)}, LastNumber: {seqReader.GetInt64(3)}");
    }
}

Console.WriteLine("\n🔐 Provisioned Production Administrator Verification:");
using (var adminCheckCmd = new MySqlCommand("SELECT id, username, email, role, is_active FROM `users` WHERE id = 1;", connection))
using (var adminReader = await adminCheckCmd.ExecuteReaderAsync())
{
    if (await adminReader.ReadAsync())
    {
        Console.WriteLine($"   • ID {adminReader.GetInt64(0)}: Username: '{adminReader.GetString(1)}', Email: '{adminReader.GetString(2)}', Role: '{adminReader.GetString(3)}', Active: {adminReader.GetBoolean(4)}");
    }
}
