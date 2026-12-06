# Portfolio Website – WPFW

## 1. Beschrijving

Dit project is een portfolio-website waarbij bezoekers projecten en blogposts kunnen bekijken. De frontend is gebouwd met React en de backend met ASP.NET Core 10. De backend communiceert met een SQL Server-database via Entity Framework Core.

## 2. Benodigdheden

Om het project lokaal te starten heb je nodig:

- .NET 10 SDK
- Node.js en npm
- SQL Server Express
- Visual Studio of Visual Studio Code
- Een browser

## 3. Database starten

De applicatie gebruikt SQL Server Express met de databasenaam `PortfolioApi`.

Controleer of SQL Server Express actief is en of de database beschikbaar is.

De connection string staat in de configuratie van de backend. De lokale verbinding gebruikt:

- Server: `LaptopvanAdyan\SQLEXPRESS`
- Database: `PortfolioApi`

De database wordt benaderd via Entity Framework Core.

## 4. Backend starten

1. Open de map `Backend/PortfolioApi` in de terminal.
2. Voer de volgende opdrachten uit:

```bash
dotnet restore
dotnet build
dotnet run
```

De API is lokaal bereikbaar via:

`https://localhost:7293`

De Swagger-documentatie is beschikbaar via:

`https://localhost:7293/swagger`

## 5. Frontend starten

1. Open een tweede terminal.
2. Ga naar de map `Frontend`.
3. Voer de volgende opdrachten uit:

```bash
npm install
npm run dev
```

De React-frontend is lokaal bereikbaar via:

`http://localhost:5174`

De frontend communiceert met de backend via de API-client in `src/api/client.js`.

## 6. Lokale koppeling

De React-frontend verstuurt HTTP-verzoeken naar de ASP.NET Core API.

De API verwerkt deze verzoeken en gebruikt Entity Framework Core om gegevens uit SQL Server op te halen of op te slaan.

De CORS-configuratie in de backend staat communicatie toe vanaf `http://localhost:5174`.

Voor authenticatie gebruikt de applicatie ASP.NET Core Identity met cookies. De frontend verstuurt deze cookies via `credentials: "include"`.

## 7. Gebruikersrollen en testaccounts

Nieuwe gebruikers kunnen zich via de registratiepagina registreren. Zij krijgen automatisch de rol `Gast`.

De rollen `Editor` en `Admin` worden via de backend en de RoleSeeder ingesteld.

Eventueel ingestelde testaccountgegevens worden lokaal via User Secrets beheerd. Bekijk deze met:

```bash
dotnet user-secrets list
```

Gevoelige gegevens en wachtwoorden worden niet in de GitHub-repository opgeslagen.

## 8. Build controleren

Voer in de frontendmap het volgende commando uit:

```bash
npm run build
```

Dit controleert of de React-frontend succesvol gebouwd kan worden.

**Uitvoer:** voeg hier de daadwerkelijke terminaluitvoer van `npm run build` toe.

## 9. Backendtests uitvoeren

Voer vanuit de backendmap of de map met de solution het volgende commando uit:


dotnet test


Dit voert de beschikbare backendtests uit. De tests slagen.


