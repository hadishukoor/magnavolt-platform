using Magnavolt.Api.Middleware;
using Magnavolt.Application;
using Magnavolt.Infrastructure;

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
builder.Services.AddControllers();

var app = builder.Build();

// Configure Middleware Pipeline
app.UseMiddleware<GlobalExceptionMiddleware>();
app.UseCors("AllowAll");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapGet("/", () => "MAGNAVOLT API Host Running");

app.Run();
