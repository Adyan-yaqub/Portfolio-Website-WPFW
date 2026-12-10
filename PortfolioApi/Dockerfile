# Stap 1: Bouw de API
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

COPY PortfolioApi.slnx ./
COPY PortfolioApi/PortfolioApi.csproj PortfolioApi/

RUN dotnet restore PortfolioApi/PortfolioApi.csproj

COPY PortfolioApi/ PortfolioApi/

RUN dotnet publish PortfolioApi/PortfolioApi.csproj \
    -c Release \
    -o /app/publish \
    /p:UseAppHost=false

# Stap 2: Start de API in een kleinere runtime-container
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final

WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080

EXPOSE 8080

ENTRYPOINT ["dotnet", "PortfolioApi.dll"]
