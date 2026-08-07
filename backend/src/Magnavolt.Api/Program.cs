using Magnavolt.Api.Middleware;
using Magnavolt.Application;
using Magnavolt.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// Register Layered Dependency Injection Modules
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);

var app = builder.Build();

// Configure Middleware Pipeline
app.UseMiddleware<GlobalExceptionMiddleware>();

app.MapGet("/", () => "MAGNAVOLT API Host Running");

app.Run();
