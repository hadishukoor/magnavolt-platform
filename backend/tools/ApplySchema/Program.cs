using MySqlConnector;

var connectionString = "Server=localhost;Port=3306;Database=magnavolt_db;User=root;Password=;";

using var connection = new MySqlConnection(connectionString);
await connection.OpenAsync();

// 1. Check existing columns
var checkColsCmd = new MySqlCommand(@"
SELECT COLUMN_NAME 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'magnavolt_db' AND TABLE_NAME = 'service_requests';", connection);

using var readerCols = await checkColsCmd.ExecuteReaderAsync();
var existingCols = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
while (await readerCols.ReadAsync())
{
    existingCols.Add(readerCols.GetString(0));
}
await readerCols.CloseAsync();

// 2. Make customer_id nullable
using var nullCmd = new MySqlCommand("ALTER TABLE `service_requests` MODIFY COLUMN `customer_id` BIGINT NULL;", connection);
await nullCmd.ExecuteNonQueryAsync();

// 3. Add snapshot columns if not present
var colsToAdd = new Dictionary<string, string>
{
    { "business_name", "VARCHAR(150) NULL" },
    { "contact_person", "VARCHAR(100) NULL" },
    { "customer_phone", "VARCHAR(50) NULL" },
    { "whatsapp_number", "VARCHAR(50) NULL" },
    { "location_area", "VARCHAR(100) NULL" },
    { "service_address", "VARCHAR(300) NULL" },
    { "landmark_notes", "VARCHAR(300) NULL" },
    { "equipment_type", "VARCHAR(100) NULL" },
    { "equipment_model", "VARCHAR(100) NULL" },
    { "additional_notes", "LONGTEXT NULL" }
};

foreach (var kvp in colsToAdd)
{
    if (!existingCols.Contains(kvp.Key))
    {
        Console.WriteLine($"Adding column {kvp.Key}...");
        using var addCmd = new MySqlCommand($"ALTER TABLE `service_requests` ADD COLUMN `{kvp.Key}` {kvp.Value};", connection);
        await addCmd.ExecuteNonQueryAsync();
    }
}

Console.WriteLine("Database schema for Phone / WhatsApp Service Request Intake updated successfully!");

var checkCmd = new MySqlCommand(@"
SELECT COLUMN_NAME, IS_NULLABLE, COLUMN_TYPE 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'magnavolt_db' AND TABLE_NAME = 'service_requests';", connection);

using var reader = await checkCmd.ExecuteReaderAsync();
Console.WriteLine("\n=== VERIFIED SERVICE_REQUESTS COLUMNS ===");
while (await reader.ReadAsync())
{
    Console.WriteLine($"{reader.GetString(0)} | Nullable: {reader.GetString(1)} | Type: {reader.GetString(2)}");
}
