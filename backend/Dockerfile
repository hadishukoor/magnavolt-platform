# Multi-stage build for MAGNAVOLT .NET 10 Web API
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy project files for layer caching
COPY ["src/Magnavolt.Core/Magnavolt.Core.csproj", "src/Magnavolt.Core/"]
COPY ["src/Magnavolt.Application/Magnavolt.Application.csproj", "src/Magnavolt.Application/"]
COPY ["src/Magnavolt.Infrastructure/Magnavolt.Infrastructure.csproj", "src/Magnavolt.Infrastructure/"]
COPY ["src/Magnavolt.Api/Magnavolt.Api.csproj", "src/Magnavolt.Api/"]
COPY ["Magnavolt.sln", "./"]

RUN dotnet restore "src/Magnavolt.Api/Magnavolt.Api.csproj"

# Copy full source and publish
COPY src/ src/
WORKDIR "/src/src/Magnavolt.Api"
RUN dotnet publish "Magnavolt.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime Image
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

# Install fontconfig & ICU dependencies for QuestPDF & Linux Unicode rendering
RUN apt-get update && apt-get install -y --no-install-recommends \
    fontconfig \
    libfreetype6 \
    libicu-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:5042
ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 5042

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:5042/healthz || exit 1

ENTRYPOINT ["dotnet", "Magnavolt.Api.dll"]
