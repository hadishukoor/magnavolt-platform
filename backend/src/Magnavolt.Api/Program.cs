using Microsoft.EntityFrameworkCore;
using Magnavolt.Infrastructure.Data;

var builder = WebApplication.CreateBuilder(args);

// Register MagnavoltDbContext with Pomelo MySQL Provider (Explicit MySQL 8.0 server version for design-time safety)
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Server=localhost;Port=3306;Database=magnavolt_db;User=root;Password=;";

builder.Services.AddDbContext<MagnavoltDbContext>(options =>
    options.UseMySql(connectionString, new MySqlServerVersion(new Version(8, 0, 36))));

var app = builder.Build();

app.MapGet("/", () => "MAGNAVOLT API Host Running");

app.Run();
