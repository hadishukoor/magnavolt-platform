using Magnavolt.Api.Middleware;
using Magnavolt.Application;
using Magnavolt.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// Register Layered Dependency Injection Modules & Controllers
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddControllers();

var app = builder.Build();

// Configure Middleware Pipeline
app.UseMiddleware<GlobalExceptionMiddleware>();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapGet("/", () => "MAGNAVOLT API Host Running");

app.Run();
