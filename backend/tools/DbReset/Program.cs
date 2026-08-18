using MySqlConnector;

var connectionString = "Server=localhost;Port=3306;Database=magnavolt_db;User=root;Password=;";

using var connection = new MySqlConnection(connectionString);
await connection.OpenAsync();

// Get all table names in database
var getTablesCmd = new MySqlCommand("SHOW TABLES;", connection);
using var reader = await getTablesCmd.ExecuteReaderAsync();
var tables = new List<string>();
while (await reader.ReadAsync())
{
    tables.Add(reader.GetString(0));
}
await reader.CloseAsync();

Console.WriteLine($"Found tables: {string.Join(", ", tables)}");

var txSql = @"
    SET FOREIGN_KEY_CHECKS = 0;
";

foreach (var tbl in tables)
{
    if (tbl.Equals("__EFMigrationsHistory", StringComparison.OrdinalIgnoreCase)) continue;
    
    if (tbl.Equals("companies", StringComparison.OrdinalIgnoreCase))
    {
        txSql += "DELETE FROM `" + tbl + "` WHERE id != 1;\n";
    }
    else if (tbl.Equals("staff_members", StringComparison.OrdinalIgnoreCase))
    {
        txSql += "DELETE FROM `" + tbl + "` WHERE id NOT IN (1, 2, 3);\n";
    }
    else if (tbl.Equals("users", StringComparison.OrdinalIgnoreCase))
    {
        txSql += "DELETE FROM `" + tbl + "` WHERE id NOT IN (1, 2, 3);\n";
    }
    else
    {
        txSql += "DELETE FROM `" + tbl + "`;\n";
        txSql += "ALTER TABLE `" + tbl + "` AUTO_INCREMENT = 1;\n";
    }
}

txSql += "SET FOREIGN_KEY_CHECKS = 1;";

using var execCmd = new MySqlCommand(txSql, connection);
await execCmd.ExecuteNonQueryAsync();

Console.WriteLine("Pristine zero-transaction baseline database reset completed successfully!");
