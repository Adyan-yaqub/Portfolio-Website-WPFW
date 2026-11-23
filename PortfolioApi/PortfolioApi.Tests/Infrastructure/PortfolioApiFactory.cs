using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using PortfolioApi.Data;

namespace PortfolioApi.Tests.Infrastructure;

public class PortfolioApiFactory : WebApplicationFactory<Program>
{
    // Maakt een tijdelijke SQLite-database aan.
    private readonly SqliteConnection _connection =
        new("Data Source=:memory:");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Houdt de tijdelijke database open tijdens de tests.
        _connection.Open();

        builder.ConfigureServices(services =>
        {
            // Verwijdert de normale databaseconfiguratie.
            services.RemoveAll<DbContextOptions<PortfolioDbContext>>();

            services.RemoveAll<
                IDbContextOptionsConfiguration<PortfolioDbContext>>();

            // Gebruikt SQLite in plaats van SQL Server.
            services.AddDbContext<PortfolioDbContext>(options =>
                options.UseSqlite(_connection));

            // Maakt de testdatabase en de benodigde tabellen aan.
            using var serviceProvider = services.BuildServiceProvider();

            using var scope = serviceProvider.CreateScope();

            var db = scope.ServiceProvider
                .GetRequiredService<PortfolioDbContext>();

            db.Database.EnsureCreated();
        });
    }

    // Sluit de tijdelijke database wanneer de testomgeving wordt afgesloten.
    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);

        if (disposing)
        {
            _connection.Dispose();
        }
    }
}
