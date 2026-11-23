using Xunit;
using System.Net;
using System.Net.Http.Json;
using PortfolioApi.Tests.Infrastructure;

namespace PortfolioApi.Tests;

public class AuthControllerTest : IClassFixture<PortfolioApiFactory>
{
    private readonly HttpClient _client;

    public AuthControllerTest(PortfolioApiFactory factory)
    {
        _client = factory.CreateClient();
    }

    // 1. Een nieuwe gebruiker registreren
    [Fact]
    public async Task Register_WithValidData_ReturnsOk()
    {
        // Arrange
        var user = new
        {
            Email = "nieuwegebruiker@test.nl",
            Password = "TestGebruiker123!"
        };

        // Act
        var response = await _client.PostAsJsonAsync(
            "/api/Auth/register", user);

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    // 2. Controleren of de geregistreerde gebruiker kan inloggen
    [Fact]
    public async Task Register_ThenLogin_UserCanLogin()
    {
        // Arrange
        var user = new
        {
            Email = "loginuser@test.nl",
            Password = "TestGebruiker123!"
        };

        // Act: registreren
        await _client.PostAsJsonAsync("/api/Auth/register", user);

        // Act: inloggen
        var response = await _client.PostAsJsonAsync(
            "/api/Auth/login", user);

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    // 3. Inloggen met een bestaand account

    [Fact]
    public async Task Login_WithCorrectPassword_ReturnsOk()
    {
        // Arrange
        var user = new
        {
            Email = "loginuser@test.nl",
            Password = "TestGebruiker123!"
        };

        // Eerst een account registreren
        await _client.PostAsJsonAsync("/api/Auth/register", user);

        // Act
        var response = await _client.PostAsJsonAsync(
            "/api/Auth/login", user);

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }





    // 4. Inloggen met een verkeerd wachtwoord
    [Fact]
    public async Task Login_WithWrongPassword_ReturnsUnauthorized()
    {
        // Arrange
        var user = new
        {
            Email = "editor@test.nl",
            Password = "Verkeerd123!"
        };

        // Act
        var response = await _client.PostAsJsonAsync(
            "/api/Auth/login", user);

        // Assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    // 5. Registreren met een ongeldig wachtwoord
    [Fact]
    public async Task Register_WithInvalidPassword_ReturnsBadRequest()
    {
        // Arrange
        var user = new
        {
            Email = "ongeldig@test.nl",
            Password = "123"
        };

        // Act
        var response = await _client.PostAsJsonAsync(
            "/api/Auth/register", user);

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
