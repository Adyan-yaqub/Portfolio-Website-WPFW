import { useEffect, useState } from "react";

function Weather() {
    const [weerText, setWeerText] = useState("Weergegevens worden geladen...");

    const WEER_URL =
        "https://api.open-meteo.com/v1/forecast?latitude=52.08&longitude=4.31&current_weather=true";

    useEffect(() => {
        async function laadWeer() {
            try {
                const response = await fetch(WEER_URL);

                if (!response.ok) {
                    throw new Error("Ophalen van weer mislukt");
                }

                const data = await response.json();
                const weer = data.current_weather;

                setWeerText(
                    `Het is nu ${weer.temperature}°C in Den Haag met ${weer.windspeed} km/u wind.`
                );
            } catch (fout) {
                console.error("Fout bij ophalen weer:", fout);
                setWeerText("Weergegevens konden niet geladen worden.");
            }
        }

        laadWeer();
    }, []);

    return (
        <section>
            <h2>Actueel weer in Den Haag</h2>
            <p>{weerText}</p>
        </section>
    );
}

export default Weather;