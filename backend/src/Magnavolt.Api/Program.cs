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
builder.Services.AddControllers();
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
    dbContext.Database.EnsureCreated();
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
