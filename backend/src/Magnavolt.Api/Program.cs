var builder = WebApplication.CreateBuilder(args);

var app = builder.Build();

app.MapGet("/", () => "MAGNAVOLT API Host Running");

app.Run();
