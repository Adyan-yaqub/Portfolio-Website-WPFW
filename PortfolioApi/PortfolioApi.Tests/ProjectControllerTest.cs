using System.Net;
using System.Net.Http.Json;
using System.Text;
using PortfolioApi.DTOs;
using PortfolioApi.Tests.Infrastructure;
using Xunit;

namespace PortfolioApi.Tests;

public class ProjectControllerTest : IClassFixture<PortfolioApiFactory>
{
    private readonly HttpClient _client;

    public ProjectControllerTest(PortfolioApiFactory factory)
    {
        // Elke test krijgt een nieuwe "nepbrowser" (dus nog niet ingelogd).
        _client = factory.CreateClient();
    }

    // ---------- GET ----------

    [Fact]
    public async Task GetAll_ReturnsCreatedProject()
    {
        // Arrange
        await CreateProjectAsEditorAsync("Mijn project");

        // Act
        var response = await _client.GetAsync("/api/Project");
        var projects = await response.Content.ReadFromJsonAsync<List<ProjectDto>>();

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains(projects!, p => p.Titel == "Mijn project");
    }

    [Fact]
    public async Task GetById_ReturnsCorrectProject()
    {
        // Arrange
        var created = await CreateProjectAsEditorAsync("Mijn project");

        // Act
        var response = await _client.GetAsync($"/api/Project/{created.Id}");
        var project = await response.Content.ReadFromJsonAsync<ProjectDto>();

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Mijn project", project!.Titel);
    }

    [Fact]
    public async Task GetById_UnknownId_ReturnsNotFound()
    {
        // Act
        var response = await _client.GetAsync("/api/Project/99999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // ---------- POST ----------

    [Fact]
    public async Task Create_WithoutLogin_ReturnsUnauthorized()
    {
        // Arrange
        var project = NieuwProject("Zonder login");

        // Act
        var response = await _client.PostAsJsonAsync("/api/Project", project);

        // Assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Create_AsGuest_ReturnsForbidden()
    {
        // Arrange: nieuwe gebruiker registreren (krijgt de rol Gast) en inloggen
        await _client.PostAsJsonAsync("/api/Auth/register",
            new { Email = "gast@test.nl", Password = "Gast12345!" });
        await LoginAsync("gast@test.nl", "Gast12345!");

        // Act
        var response = await _client.PostAsJsonAsync("/api/Project", NieuwProject("Gast"));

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
        var response = await _client.PostAsync("/api/Project", kapotteJson);

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Create_AsEditor_SavesProject()
    {
        // Arrange
        await LoginAsync(EditorEmail, EditorPassword);

        // Act
        var response = await _client.PostAsJsonAsync("/api/Project", NieuwProject("Editor project"));
        var created = await response.Content.ReadFromJsonAsync<ProjectDto>();

        // Assert: 201 én het project is echt opgeslagen
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var opgehaald = await _client.GetFromJsonAsync<ProjectDto>($"/api/Project/{created!.Id}");
        Assert.Equal("Editor project", opgehaald!.Titel);
    }

    [Fact]
    public async Task Create_AsAdmin_ReturnsCreated()
    {
        // Arrange
        await LoginAsync(AdminEmail, AdminPassword);

        // Act
        var response = await _client.PostAsJsonAsync("/api/Project", NieuwProject("Admin project"));

        // Assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    // ---------- PUT ----------

    [Fact]
    public async Task Update_AsEditor_ChangesProject()
    {
        // Arrange
        var created = await CreateProjectAsEditorAsync("Oude titel");
        var wijziging = new ProjectUpdateDto
        {
            Titel = "Nieuwe titel",
            Beschrijving = "Aangepast",
            Categorie = "Web",
            GitHubUrl = "https://github.com/test/nieuw",
            Datum = new DateTime(2026, 2, 1)
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/Project/{created.Id}", wijziging);

        // Assert: 204 én de nieuwe titel staat er echt
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var opgehaald = await _client.GetFromJsonAsync<ProjectDto>($"/api/Project/{created.Id}");
        Assert.Equal("Nieuwe titel", opgehaald!.Titel);
    }

    [Fact]
    public async Task Update_UnknownId_ReturnsNotFound()
    {
        // Arrange
        await LoginAsync(EditorEmail, EditorPassword);
        var wijziging = new ProjectUpdateDto
        {
            Titel = "X",
            Beschrijving = "X",
            Categorie = "X",
            GitHubUrl = "https://github.com/test/x",
            Datum = new DateTime(2026, 1, 1)
        };

        // Act
        var response = await _client.PutAsJsonAsync("/api/Project/99999", wijziging);

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // ---------- DELETE ----------

    [Fact]
    public async Task Delete_AsAdmin_RemovesProject()
    {
        // Arrange
        var created = await CreateProjectAsEditorAsync("Wordt verwijderd");
        await LoginAsync(AdminEmail, AdminPassword);

        // Act
        var response = await _client.DeleteAsync($"/api/Project/{created.Id}");

        // Assert: 204 én het project bestaat niet meer
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var opgehaald = await _client.GetAsync($"/api/Project/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, opgehaald.StatusCode);
    }

    [Fact]
    public async Task Delete_UnknownId_ReturnsNotFound()
    {
        // Arrange
        await LoginAsync(AdminEmail, AdminPassword);

        // Act
        var response = await _client.DeleteAsync("/api/Project/99999");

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

    // Maakt een project-object om te versturen.
    private static ProjectCreateDto NieuwProject(string titel) => new()
    {
        Titel = titel,
        Beschrijving = "Project voor de test",
        Categorie = "Software",
        GitHubUrl = "https://github.com/test/project",
        Datum = new DateTime(2026, 1, 1)
    };

    // Logt in als Editor en maakt een project aan, zodat andere tests iets hebben om mee te werken.
    private async Task<ProjectDto> CreateProjectAsEditorAsync(string titel)
    {
        await LoginAsync(EditorEmail, EditorPassword);
        var response = await _client.PostAsJsonAsync("/api/Project", NieuwProject(titel));
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<ProjectDto>())!;
    }
}