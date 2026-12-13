Portfolio Website – Full-Stack Webapplicatie

Een persoonlijke portfolio-website die ik ontwikkel als onderdeel van mijn opleiding HBO-ICT Software Engineering aan De Haagse Hogeschool.

Met dit project laat ik mijn vaardigheden zien op het gebied van frontend- en backendontwikkeling, databasebeheer, API-ontwikkeling en het publiceren van een applicatie met Docker en Microsoft Azure.

Online portfolio

Website: https://portfolio-frontend.prouddune-f49d3725.belgiumcentral.azurecontainerapps.io

Gebruikte technologieën

Frontend

React

JavaScript

HTML5 en CSS3

Vite

Nginx

Backend

C#

ASP.NET Core Web API (.NET 10)

Entity Framework Core

ASP.NET Core Identity

Database

Microsoft SQL Server

Azure SQL Database

Ontwikkel- en publicatiehulpmiddelen

Docker en Docker Compose

Microsoft Azure

Azure Container Registry (ACR)

Git en GitHub

GitHub Actions

Visual Studio en Visual Studio Code

Swagger / OpenAPI

Functionaliteiten

Persoonlijke portfolio met projecten en blogberichten.

REST API voor het beheren van portfolio-inhoud.

Databasekoppeling met Entity Framework Core.

CRUD-functionaliteiten voor projecten en blogberichten.

Gebruikersregistratie, inloggen en uitloggen.

Rollen en toegangsrechten voor Gast, Editor en Admin.

Responsief ontwerp voor verschillende schermformaten.

Project lokaal starten

Voor het lokaal uitvoeren van het project zijn Docker Desktop en Docker Compose nodig.

Clone de GitHub-repository.

Open de projectmap waarin compose.yaml staat.

Maak in deze map een .env-bestand aan met de benodigde configuratie.

Start de applicatie met:

docker compose up -d --build

Controleer of de containers draaien met:

docker compose ps

De lokale website is vervolgens beschikbaar via:

http://localhost:8081

De applicatie bestaat lokaal uit drie services:

frontend: React-frontend.

api: ASP.NET Core API.

db: SQL Server-database.

Configuratie invullen

De configuratie voor Docker Compose wordt ingevuld in een .env-bestand in de hoofdmap van het project.

Gebruik hiervoor de volgende variabelen:

MSSQL_SA_PASSWORD=VUL_HIER_EEN_EIGEN_WACHTWOORD_IN

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=VUL_HIER_EEN_EIGEN_WACHTWOORD_IN

EDITOR_EMAIL=editor@example.com
EDITOR_PASSWORD=VUL_HIER_EEN_EIGEN_WACHTWOORD_IN

Vul zelf de gewenste testgegevens in. Het .env-bestand bevat gevoelige configuratie en wordt daarom niet naar GitHub gepusht. Het bestand staat in .gitignore.

Database en migraties

De database wordt beheerd met Entity Framework Core. Databasewijzigingen worden bijgehouden met migrations.

Om de database bij te werken met de beschikbare migraties, open je een terminal in de map PortfolioApi en voer je het volgende commando uit:

dotnet ef database update

Dit commando past de beschikbare migraties toe op de database die is ingesteld bij DefaultConnection. Controleer vooraf of de verbindingsinstellingen naar de juiste database verwijzen.

In de lokale Docker-omgeving wordt de SQL Server-database door de db-service uitgevoerd. In Azure wordt Azure SQL Database gebruikt.

Testrollen beschikbaar maken

Bij het starten van de API wordt de RoleSeeder uitgevoerd. Deze zorgt ervoor dat de rollen Gast, Editor en Admin beschikbaar zijn.

De testaccounts voor Editor en Admin worden aangemaakt op basis van de configuratie uit het .env-bestand. Hiervoor worden de volgende variabelen gebruikt:

ADMIN_EMAIL

ADMIN_PASSWORD

EDITOR_EMAIL

EDITOR_PASSWORD

Nieuwe gebruikers die zich via de website registreren, krijgen standaard de rol Gast.

De rollen bepalen welke acties een gebruiker mag uitvoeren. Gast heeft geen schrijfrechten. Editor en Admin hebben de toegestane schrijfrechten voor het beheren van projecten en blogberichten.

Publiceren via GitHub Actions en Azure

De applicatie wordt gepubliceerd met behulp van GitHub Actions en Azure Container Registry.

Wijzigingen worden naar de main-branch van GitHub gepusht.

De workflow Portfolio CI-CD wordt gestart.

GitHub Actions voert de ingestelde controles uit en bouwt de Docker-images van de frontend en API.

De gebouwde images worden naar Azure Container Registry gepusht.

De Azure Container Apps gebruiken de gepubliceerde images om de applicatie online uit te voeren.

Een wijziging wordt vastgelegd met Git:

git add .
git commit -m "Beschrijf de wijziging"
git push origin main

Na het pushen controleer ik in GitHub onder Actions of de workflow succesvol is uitgevoerd. Vervolgens controleer ik of de juiste images in Azure Container Registry staan en of de Azure Container Apps de nieuwe versie gebruiken.

Gegevensopslag

Lokaal gebruikt de database een benoemd Docker-volume. Hierdoor blijven databasegegevens behouden wanneer containers worden vervangen, zolang het volume niet wordt verwijderd.

In Azure worden de gegevens opgeslagen in Azure SQL Database. Deze database staat los van de frontend- en API-containers. Hierdoor blijven bestaande projecten en blogberichten behouden wanneer de applicatie opnieuw wordt gepubliceerd.

Projectstatus

De portfolio-website bestaat uit een React-frontend, een ASP.NET Core API en een database. De applicatie kan lokaal met Docker Compose worden gestart en is daarnaast gepubliceerd in Microsoft Azure.

Dit project helpt mij mijn vaardigheden als Software Engineer verder te ontwikkelen, met aandacht voor full-stackontwikkeling, veilige applicaties, databasebeheer en automatisch publiceren
