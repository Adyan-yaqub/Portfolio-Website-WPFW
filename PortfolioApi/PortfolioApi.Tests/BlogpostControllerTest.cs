using System.Net;
using System.Net.Http.Json;
using System.Text;
using PortfolioApi.DTOs;
using PortfolioApi.Tests.Infrastructure;
using Xunit;

namespace PortfolioApi.Tests;

public class BlogpostControllerTest : IClassFixture<PortfolioApiFactory>
{
    private readonly HttpClient _client;

    public BlogpostControllerTest(PortfolioApiFactory factory)
    {
        // Elke test krijgt een nieuwe "nepbrowser" (dus nog niet ingelogd).
        _client = factory.CreateClient();
    }

    // ---------- GET ----------

    [Fact]
    public async Task GetAll_ReturnsCreatedBlogpost()
    {
        // Arrange
        await CreateBlogpostAsEditorAsync("Mijn blog");

        // Act
        var response = await _client.GetAsync("/api/Blogpost");
        var blogposts = await response.Content.ReadFromJsonAsync<List<BlogpostDto>>();

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains(blogposts!, b => b.Titel == "Mijn blog");
    }

    [Fact]
    public async Task GetById_ReturnsCorrectBlogpost()
    {
        // Arrange
        var created = await CreateBlogpostAsEditorAsync("Mijn blog");

        // Act
        var response = await _client.GetAsync($"/api/Blogpost/{created.Id}");
        var blogpost = await response.Content.ReadFromJsonAsync<BlogpostDto>();

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Mijn blog", blogpost!.Titel);
    }

    [Fact]
    public async Task GetById_UnknownId_ReturnsNotFound()
    {
        // Act
        var response = await _client.GetAsync("/api/Blogpost/99999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // ---------- POST ----------

    [Fact]
    public async Task Create_WithoutLogin_ReturnsUnauthorized()
    {
        // Arrange
        var blogpost = NieuweBlogpost("Zonder login");

        // Act
        var response = await _client.PostAsJsonAsync("/api/Blogpost", blogpost);

        // Assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Create_AsGuest_ReturnsForbidden()
    {
        // Arrange: nieuwe gebruiker registreren (krijgt de rol Gast) en inloggen
        await _client.PostAsJsonAsync("/api/Auth/register",
            new { Email = "gastblog@test.nl", Password = "Gast12345!" });
        await LoginAsync("gastblog@test.nl", "Gast12345!");

        // Act
        var response = await _client.PostAsJsonAsync("/api/Blogpost", NieuweBlogpost("Gast"));

        // Assert: wel ingelogd, maar geen Editor of Admin
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Create_InvalidJson_ReturnsBadRequest()
    {
        // Arrange
        await LoginAsync(EditorEmail, EditorPassword);
        var kapotteJson = new StringContent("{ invalid", Encoding.UTF8, "application/json");

        // Act
        var response = await _client.PostAsync("/api/Blogpost", kapotteJson);

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Create_AsEditor_SavesBlogpost()
    {
        // Arrange
        await LoginAsync(EditorEmail, EditorPassword);

        // Act
        var response = await _client.PostAsJsonAsync("/api/Blogpost", NieuweBlogpost("Editor blog"));
        var created = await response.Content.ReadFromJsonAsync<BlogpostDto>();

        // Assert: 201 én de blogpost is echt opgeslagen
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var opgehaald = await _client.GetFromJsonAsync<BlogpostDto>($"/api/Blogpost/{created!.Id}");
        Assert.Equal("Editor blog", opgehaald!.Titel);
    }

    [Fact]
    public async Task Create_AsAdmin_ReturnsCreated()
    {
        // Arrange
        await LoginAsync(AdminEmail, AdminPassword);

        // Act
        var response = await _client.PostAsJsonAsync("/api/Blogpost", NieuweBlogpost("Admin blog"));

        // Assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    // ---------- PUT ----------

    [Fact]
    public async Task Update_AsEditor_ChangesBlogpost()
    {
        // Arrange
        var created = await CreateBlogpostAsEditorAsync("Oude titel");
        var wijziging = new BlogpostUpdateDto
        {
            Titel = "Nieuwe titel",
            Inhoud = "Aangepaste inhoud.",
            Publicatiedatum = new DateTime(2026, 2, 1)
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/Blogpost/{created.Id}", wijziging);

        // Assert: 204 én de nieuwe titel staat er echt
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var opgehaald = await _client.GetFromJsonAsync<BlogpostDto>($"/api/Blogpost/{created.Id}");
        Assert.Equal("Nieuwe titel", opgehaald!.Titel);
    }

    [Fact]
    public async Task Update_UnknownId_ReturnsNotFound()
    {
        // Arrange
        await LoginAsync(EditorEmail, EditorPassword);
        var wijziging = new BlogpostUpdateDto
        {
            Titel = "X",
            Inhoud = "X",
            Publicatiedatum = new DateTime(2026, 1, 1)
        };

        // Act
        var response = await _client.PutAsJsonAsync("/api/Blogpost/99999", wijziging);

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // ---------- DELETE ----------

    [Fact]
    public async Task Delete_AsAdmin_RemovesBlogpost()
    {
        // Arrange
        var created = await CreateBlogpostAsEditorAsync("Wordt verwijderd");
        await LoginAsync(AdminEmail, AdminPassword);

        // Act
        var response = await _client.DeleteAsync($"/api/Blogpost/{created.Id}");

        // Assert: 204 én de blogpost bestaat niet meer
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var opgehaald = await _client.GetAsync($"/api/Blogpost/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, opgehaald.StatusCode);
    }

    [Fact]
    public async Task Delete_UnknownId_ReturnsNotFound()
    {
        // Arrange
        await LoginAsync(AdminEmail, AdminPassword);

        // Act
        var response = await _client.DeleteAsync("/api/Blogpost/99999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // ---------- Hulpmethodes ----------

    private const string EditorEmail = "ikbeneditor@gmail.com";
    private const string EditorPassword = "Ikbeneditor123!";
    private const string AdminEmail = "ikbenadmin@gmail.com";
    private const string AdminPassword = "Ikbenadmin123!";

    // Logt in. De cookie blijft in _client zitten, net als in een browser.
    private async Task LoginAsync(string email, string password)
    {
        var response = await _client.PostAsJsonAsync("/api/Auth/login",
            new { Email = email, Password = password });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    // Maakt een blogpost-object om te versturen.
    private static BlogpostCreateDto NieuweBlogpost(string titel) => new()
    {
        Titel = titel,
        Inhoud = "Inhoud voor de test.",
        Publicatiedatum = new DateTime(2026, 1, 1)
    };

    // Logt in als Editor en maakt een blogpost aan als voorbereiding.
    private async Task<BlogpostDto> CreateBlogpostAsEditorAsync(string titel)
    {
        await LoginAsync(EditorEmail, EditorPassword);
        var response = await _client.PostAsJsonAsync("/api/Blogpost", NieuweBlogpost(titel));
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<BlogpostDto>())!;
    }
}