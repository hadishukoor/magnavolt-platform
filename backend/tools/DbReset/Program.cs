using MySqlConnector;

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
Console.WriteLine(isExecute ? "⚡ MAGNAVOLT DATABASE RESET EXECUTION" : "🔍 MAGNAVOLT DATABASE INSPECTION (READ-ONLY)");
Console.WriteLine("=================================================");

Console.WriteLine("\n📊 Current Database Tables & Record Counts:");
var currentCounts = new Dictionary<string, long>();
foreach (var tbl in tables)
{
    using var cmd = new MySqlCommand($"SELECT COUNT(*) FROM `{tbl}`;", connection);
    var count = Convert.ToInt64(await cmd.ExecuteScalarAsync());
    currentCounts[tbl] = count;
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
using (var usersCmd = new MySqlCommand("SELECT id, username, role, staff_member_id, is_active FROM `users`;", connection))
using (var usersReader = await usersCmd.ExecuteReaderAsync())
{
    while (await usersReader.ReadAsync())
    {
        var staffId = usersReader.IsDBNull(3) ? "none" : $"Staff #{usersReader.GetInt64(3)}";
        Console.WriteLine($"   • ID {usersReader.GetInt64(0)}: {usersReader.GetString(1),-12} (Role: {usersReader.GetString(2),-10}, {staffId,-10}, Active={usersReader.GetBoolean(4)})");
    }
}

Console.WriteLine("\n⚙️ Preserved Spare Parts Catalog (Current Stock):");
using (var partsCmd = new MySqlCommand("SELECT id, part_number, part_name, stock_quantity, default_selling_price, is_active FROM `parts`;", connection))
using (var partsReader = await partsCmd.ExecuteReaderAsync())
{
    while (await partsReader.ReadAsync())
    {
        Console.WriteLine($"   • ID {partsReader.GetInt64(0)}: {partsReader.GetString(1),-10} - {partsReader.GetString(2),-36} | Stock: {partsReader.GetInt32(3),3} | Price: {partsReader.GetDecimal(4),7:F2} AED");
    }
}

if (!isExecute)
{
    Console.WriteLine("\n💡 Run with '--execute' to perform the controlled reset.");
    return;
}

// 2. Perform Controlled Database Cleanup
Console.WriteLine("\n-------------------------------------------------");
Console.WriteLine("🧹 Executing Controlled Database Reset...");
Console.WriteLine("-------------------------------------------------");

// Ordered transactional table cleanup
var tablesToPurge = new[]
{
    "invoice_payments",
    "invoice_items",
    "invoices",
    "quotation_revisions",
    "quotation_items",
    "quotations",
    "service_request_parts",
    "service_request_activities",
    "ServiceRequestAttachments",
    "service_requests",
    "equipment_service_history",
    "equipment",
    "customer_locations",
    "customers",
    "stock_movements",
    "spare_parts_order_payments",
    "spare_parts_order_items",
    "spare_parts_orders",
    "notifications",
    "audit_logs",
    "refresh_tokens",
    "push_subscriptions"
};

var txSql = "SET FOREIGN_KEY_CHECKS = 0;\n";

foreach (var tbl in tablesToPurge)
{
    if (tables.Contains(tbl, StringComparer.OrdinalIgnoreCase))
    {
        txSql += $"DELETE FROM `{tbl}`;\n";
        txSql += $"ALTER TABLE `{tbl}` AUTO_INCREMENT = 1;\n";
    }
}

// Ensure non-seed staff members or users are removed if any were created
txSql += "DELETE FROM `staff_members` WHERE id NOT IN (1, 2, 3);\n";
txSql += "DELETE FROM `users` WHERE id NOT IN (1, 2, 3, 4);\n";
txSql += "DELETE FROM `companies` WHERE id != 1;\n";
txSql += "DELETE FROM `parts` WHERE id NOT IN (1, 2, 3);\n";

// Restore 3 baseline parts to pristine stock quantities
txSql += @"
UPDATE `parts` 
SET stock_quantity = 15, minimum_stock_quantity = 3, default_selling_price = 185.00, stock_status = 1, is_active = 1, updated_at = UTC_TIMESTAMP()
WHERE id = 1;

UPDATE `parts` 
SET stock_quantity = 10, minimum_stock_quantity = 2, default_selling_price = 240.00, stock_status = 1, is_active = 1, updated_at = UTC_TIMESTAMP()
WHERE id = 2;

UPDATE `parts` 
SET stock_quantity = 8, minimum_stock_quantity = 2, default_selling_price = 350.00, stock_status = 1, is_active = 1, updated_at = UTC_TIMESTAMP()
WHERE id = 3;

SET FOREIGN_KEY_CHECKS = 1;
";

using (var execCmd = new MySqlCommand(txSql, connection))
{
    await execCmd.ExecuteNonQueryAsync();
}

Console.WriteLine("✅ Database transactional cleanup & baseline restoration completed successfully!");

Console.WriteLine("\n=================================================");
Console.WriteLine("📊 POST-RESET DATABASE TABLE RECORD COUNTS");
Console.WriteLine("=================================================");

foreach (var tbl in tables)
{
    using var cmd = new MySqlCommand($"SELECT COUNT(*) FROM `{tbl}`;", connection);
    var count = Convert.ToInt64(await cmd.ExecuteScalarAsync());
    var prev = currentCounts.TryGetValue(tbl, out var p) ? p : 0;
    var diff = count - prev;
    var diffStr = diff == 0 ? "(no change)" : $"({diff:+0;-0;0})";
    Console.WriteLine($"   • {tbl,-32}: {count,4} records {diffStr}");
}

Console.WriteLine("\n⚙️ Restored Spare Parts Catalog Verification:");
using (var partsCmd = new MySqlCommand("SELECT id, part_number, part_name, stock_quantity, default_selling_price FROM `parts`;", connection))
using (var partsReader = await partsCmd.ExecuteReaderAsync())
{
    while (await partsReader.ReadAsync())
    {
        Console.WriteLine($"   • ID {partsReader.GetInt64(0)}: {partsReader.GetString(1),-10} - {partsReader.GetString(2),-36} | Stock: {partsReader.GetInt32(3),3} (Pristine) | Price: {partsReader.GetDecimal(4),7:F2} AED");
    }
}

Console.WriteLine("\n👥 Preserved Staff Members Verification:");
using (var staffCmd = new MySqlCommand("SELECT id, staff_name, phone_number, is_active FROM `staff_members`;", connection))
using (var staffReader = await staffCmd.ExecuteReaderAsync())
{
    while (await staffReader.ReadAsync())
    {
        Console.WriteLine($"   • ID {staffReader.GetInt64(0)}: {staffReader.GetString(1)} ({staffReader.GetString(2)}), Active: {staffReader.GetBoolean(3)}");
    }
}

Console.WriteLine("\n🔐 Preserved Authentication Users Verification:");
using (var usersCmd = new MySqlCommand("SELECT id, username, role, staff_member_id, is_active FROM `users`;", connection))
using (var usersReader = await usersCmd.ExecuteReaderAsync())
{
    while (await usersReader.ReadAsync())
    {
        var staffId = usersReader.IsDBNull(3) ? "none" : $"Staff #{usersReader.GetInt64(3)}";
        Console.WriteLine($"   • ID {usersReader.GetInt64(0)}: {usersReader.GetString(1),-12} (Role: {usersReader.GetString(2),-10}, {staffId,-10}, Active: {usersReader.GetBoolean(4)})");
    }
}
