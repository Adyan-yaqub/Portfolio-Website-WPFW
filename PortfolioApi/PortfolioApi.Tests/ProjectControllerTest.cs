using PortfolioApi.DTOs;
using PortfolioApi.Tests.Infrastructure;
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace PortfolioApi.Tests;

public class ProjectControllerTest : IDisposable
{
    private readonly PortfolioApiFactory _factory;
    private readonly HttpClient _client;

    // Gebruik dezelfde gegevens als in jouw RoleSeeder-configuratie.
    private const string EditorEmail = "ikbeneditor@gmail.com";
    private const string EditorPassword = "Ikbeneditor123!";

    private const string AdminEmail = "ikbenadmin@gmail.com";
    private const string AdminPassword = "Ikbenadmin123!";

    public ProjectControllerTest()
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
        await CreateProjectAsEditorAsync("Mijn project");

        // Act
        var response = await _client.GetAsync("/api/Project");
        var projects = await response.Content.ReadFromJsonAsync<List<ProjectDto>>();

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(projects);
        Assert.Contains(projects, p => p.Titel == "Mijn project");
    }


    [Fact]
    public async Task GetById_Returns_OkResult()
    {
        // Arrange
        var created = await CreateProjectAsEditorAsync("Mijn project");

        // Opnieuw inloggen als Editor
        await LoginAsync(EditorEmail, EditorPassword);

        // Act
        var response = await _client.GetAsync($"/api/Project/{created.Id}");
        var project = await response.Content.ReadFromJsonAsync<ProjectDto>();

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(project);
        Assert.Equal("Mijn project", project.Titel);
    }


    [Fact]
    public async Task GetById_Returns_NotFoundResult()
    {
        // Arrange
        var onbekendId = 99999;

        // Act
        var response = await _client.GetAsync($"/api/Project/{onbekendId}");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Create_NewProject_Returns_Created()
    {
        // Arrange
        await LoginAsync(EditorEmail, EditorPassword);
        var project = NieuwProject("Nieuw project");

        // Act
        var response = await _client.PostAsJsonAsync("/api/Project", project);
        var created = await response.Content.ReadFromJsonAsync<ProjectDto>();

        // Assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.NotNull(created);
        Assert.Equal("Nieuw project", created.Titel);

        // Controleren of het project echt is opgeslagen.
        var getResponse = await _client.GetAsync($"/api/Project/{created.Id}");
        var opgeslagen = await getResponse.Content.ReadFromJsonAsync<ProjectDto>();

        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);
        Assert.Equal("Nieuw project", opgeslagen!.Titel);
    }

    [Fact]
    public async Task Create_NewProject_Returns_Forbidden()
    {
        // Arrange
        await _client.PostAsJsonAsync("/api/Auth/register",
            new
            {
                Email = "gast@test.nl",
                Password = "Gast12345!"
            });

        await LoginAsync("gast@test.nl", "Gast12345!");

        var project = NieuwProject("Gast project");

        // Act
        var response = await _client.PostAsJsonAsync("/api/Project", project);

        // Assert
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Update_ProjectById_Returns_NoContent()
    {
        // Arrange
        var created = await CreateProjectAsEditorAsync("Oud project");

        var updatedProject = new ProjectUpdateDto
        {
            Titel = "Aangepast project",
            Beschrijving = "Nieuwe beschrijving",
            Categorie = "Webdevelopment",
            GitHubUrl = "https://github.com/test/updated",
            Datum = new DateTime(2026, 2, 1)
        };

        // Act
        var response = await _client.PutAsJsonAsync(
            $"/api/Project/{created.Id}", updatedProject);

        // Assert
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Controleren of de wijziging is opgeslagen.
        var getResponse = await _client.GetAsync($"/api/Project/{created.Id}");
        var opgeslagen = await getResponse.Content.ReadFromJsonAsync<ProjectDto>();

        Assert.Equal("Aangepast project", opgeslagen!.Titel);
        Assert.Equal("Nieuwe beschrijving", opgeslagen.Beschrijving);
    }

    [Fact]
    public async Task Update_ProjectById_Returns_NotFound()
    {
        // Arrange
        await LoginAsync(EditorEmail, EditorPassword);

        var updatedProject = new ProjectUpdateDto
        {
            Titel = "Aangepast project",
            Beschrijving = "Nieuwe beschrijving",
            Categorie = "Software",
            GitHubUrl = "https://github.com/test/project",
            Datum = new DateTime(2026, 2, 1)
        };

        // Act
        var response = await _client.PutAsJsonAsync(
            "/api/Project/99999", updatedProject);

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Delete_ProjectById_Returns_NoContent()
    {
        // Arrange
        var created = await CreateProjectAsEditorAsync("Te verwijderen project");

        await LoginAsync(AdminEmail, AdminPassword);

        // Act
        var response = await _client.DeleteAsync($"/api/Project/{created.Id}");

        // Assert
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        // Controleren of het project daadwerkelijk verwijderd is.
        var getResponse = await _client.GetAsync($"/api/Project/{created.Id}");

        Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);
    }

    [Fact]
    public async Task Delete_ProjectById_Returns_NotFound()
    {
        // Arrange
        await LoginAsync(AdminEmail, AdminPassword);

        // Act
        var response = await _client.DeleteAsync("/api/Project/99999");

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

    // Hulpmethode om een project aan te maken als Editor.
    private async Task<ProjectDto> CreateProjectAsEditorAsync(string titel)
    {
        await LoginAsync(EditorEmail, EditorPassword);

        var response = await _client.PostAsJsonAsync(
            "/api/Project", NieuwProject(titel));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        var created = await response.Content.ReadFromJsonAsync<ProjectDto>();

        return created!;
    }

    // Hulpmethode voor nieuwe projectgegevens.
    private ProjectCreateDto NieuwProject(string titel)
    {
        return new ProjectCreateDto
        {
            Titel = titel,
            Beschrijving = "Testbeschrijving",
            Categorie = "Software",
            GitHubUrl = "https://github.com/test/project",
            Datum = new DateTime(2026, 1, 1)
        };
    }

    public void Dispose()
    {
        _client.Dispose();
        _factory.Dispose();
    }
}
