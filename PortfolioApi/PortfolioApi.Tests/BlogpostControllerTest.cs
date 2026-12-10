using PortfolioApi.DTOs;
using PortfolioApi.Tests.Infrastructure;
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace PortfolioApi.Tests;

public class BlogpostControllerTest : IDisposable
{
    private readonly PortfolioApiFactory _factory;
    private readonly HttpClient _client;



    // Gebruik dezelfde gegevens als in jouw RoleSeeder-configuratie.
    private const string EditorEmail = "ikbeneditor@gmail.com";
    private const string EditorPassword = "Ikbeneditor123!";

    private const string AdminEmail = "ikbenadmin@gmail.com";
    private const string AdminPassword = "Ikbenadmin123!";



    public BlogpostControllerTest()
    {
        _factory = new PortfolioApiFactory();
        _client = _factory.CreateClient(
            new WebApplicationFactoryClientOptions
            {
                BaseAddress = new Uri("https://localhost")
            });
    }

    [Fact]
    public async Task GetAll_Returns_OkResult()
    {
        // Arrange
        await CreateBlogpostAsEditorAsync("Mijn blogpost");

        // Act
        var response = await _client.GetAsync("/api/Blogpost");
        var blogposts = await response.Content.ReadFromJsonAsync<List<BlogpostDto>>();

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(blogposts);
        Assert.Contains(blogposts, b => b.Titel == "Mijn blogpost");
    }

    [Fact]
    public async Task GetById_Returns_OkResult()
    {
        // Arrange
        var created = await CreateBlogpostAsEditorAsync("Mijn blogpost");

        await LoginAsync(EditorEmail, EditorPassword);

        // Act
        var response = await _client.GetAsync($"/api/Blogpost/{created.Id}");
        var blogpost = await response.Content.ReadFromJsonAsync<BlogpostDto>();

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(blogpost);
        Assert.Equal("Mijn blogpost", blogpost.Titel);
    }

    [Fact]
    public async Task GetById_Returns_NotFoundResult()
    {
        // Arrange
        var onbekendId = 99999;

        // Act
        var response = await _client.GetAsync($"/api/Blogpost/{onbekendId}");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Create_NewBlogpost_Returns_Created()
    {
        // Arrange
        await LoginAsync(EditorEmail, EditorPassword);
        var blogpost = NieuweBlogpost("Nieuwe blogpost");

        // Act
        var response = await _client.PostAsJsonAsync("/api/Blogpost", blogpost);
        var created = await response.Content.ReadFromJsonAsync<BlogpostDto>();

        // Assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.NotNull(created);
        Assert.Equal("Nieuwe blogpost", created.Titel);

        // Controleren of de blogpost echt is opgeslagen.
        var getResponse = await _client.GetAsync($"/api/Blogpost/{created.Id}");
        var opgeslagen = await getResponse.Content.ReadFromJsonAsync<BlogpostDto>();

        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);
        Assert.Equal("Nieuwe blogpost", opgeslagen!.Titel);
    }

    [Fact]
    public async Task Create_NewBlogpost_Returns_Forbidden()
    {
        // Arrange
        await _client.PostAsJsonAsync("/api/Auth/register",
            new
            {
                Email = "gastblog@test.nl",
                Password = "Gast12345!"
            });

        await LoginAsync("gastblog@test.nl", "Gast12345!");

        var blogpost = NieuweBlogpost("Gast blogpost");

        // Act
        var response = await _client.PostAsJsonAsync("/api/Blogpost", blogpost);

        // Assert
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Update_BlogpostById_Returns_NoContent()
    {
        // Arrange
        var created = await CreateBlogpostAsEditorAsync("Oude blogpost");

        var updatedBlogpost = new BlogpostUpdateDto
        {
            Titel = "Aangepaste blogpost",
            Inhoud = "De inhoud is aangepast.",
            Publicatiedatum = new DateTime(2026, 2, 1)
        };

        // Act
        var response = await _client.PutAsJsonAsync(
            $"/api/Blogpost/{created.Id}", updatedBlogpost);

        // Assert
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Controleren of de wijziging is opgeslagen.
        var getResponse = await _client.GetAsync($"/api/Blogpost/{created.Id}");
        var opgeslagen = await getResponse.Content.ReadFromJsonAsync<BlogpostDto>();

        Assert.Equal("Aangepaste blogpost", opgeslagen!.Titel);
        Assert.Equal("De inhoud is aangepast.", opgeslagen.Inhoud);
    }

    [Fact]
    public async Task Update_BlogpostById_Returns_NotFound()
    {
        // Arrange
        await LoginAsync(EditorEmail, EditorPassword);

        var updatedBlogpost = new BlogpostUpdateDto
        {
            Titel = "Aangepaste blogpost",
            Inhoud = "Nieuwe inhoud",
            Publicatiedatum = new DateTime(2026, 2, 1)
        };

        // Act
        var response = await _client.PutAsJsonAsync(
            "/api/Blogpost/99999", updatedBlogpost);

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Delete_BlogpostById_Returns_NoContent()
    {
        // Arrange
        var created = await CreateBlogpostAsEditorAsync("Te verwijderen blogpost");

        await LoginAsync(AdminEmail, AdminPassword);

        // Act
        var response = await _client.DeleteAsync($"/api/Blogpost/{created.Id}");

        // Assert
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Controleren of de blogpost daadwerkelijk verwijderd is.
        var getResponse = await _client.GetAsync($"/api/Blogpost/{created.Id}");

        Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);
    }

    [Fact]
    public async Task Delete_BlogpostById_Returns_NotFound()
    {
        // Arrange
        await LoginAsync(AdminEmail, AdminPassword);

        // Act
        var response = await _client.DeleteAsync("/api/Blogpost/99999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // Hulpmethode om in te loggen.
    private async Task LoginAsync(string email, string password)
    {
        var login = new
        {
            Email = email,
            Password = password
        };

        var response = await _client.PostAsJsonAsync("/api/Auth/login", login);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    // Hulpmethode om een blogpost aan te maken als Editor.
    private async Task<BlogpostDto> CreateBlogpostAsEditorAsync(string titel)
    {
        await LoginAsync(EditorEmail, EditorPassword);

        var response = await _client.PostAsJsonAsync(
            "/api/Blogpost", NieuweBlogpost(titel));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        var created = await response.Content.ReadFromJsonAsync<BlogpostDto>();

        return created!;
    }

    // Hulpmethode voor nieuwe blogpostgegevens.
    private BlogpostCreateDto NieuweBlogpost(string titel)
    {
        return new BlogpostCreateDto
        {
            Titel = titel,
            Inhoud = "Testinhoud voor de blogpost.",
            Publicatiedatum = new DateTime(2026, 1, 1)
        };
    }

    public void Dispose()
    {
        _client.Dispose();
        _factory.Dispose();
    }
}
