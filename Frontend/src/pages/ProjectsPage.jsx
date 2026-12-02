import { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard.jsx";

export default function ProjectsPage() {
  // State is het geheugen van de pagina: de projecten en wat er nu getoond moet worden.
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading"); // loading, success, empty of error

  // useEffect draait nadat de pagina getoond is. Hier halen we de gegevens op.
  useEffect(() => {
    const controller = new AbortController(); // hiermee kunnen we een verzoek annuleren

    async function load() {
      try {
        const response = await fetch("/projects.json", { signal: controller.signal });
        if (!response.ok) throw new Error("Ophalen mislukt");
        const data = await response.json();
        if (controller.signal.aborted) return; // de pagina is al weg of vervangen
        setProjects(data);
        setStatus(data.length ? "success" : "empty"); // lege lijst = "empty"
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }

    load();
    return () => controller.abort(); // opruimen als de pagina verdwijnt
  }, []); // [] = alleen bij het openen van de pagina

  // Per status laten we iets anders zien.
  if (status === "loading") return <p role="status">Projecten laden…</p>;
  if (status === "error") return <p role="alert">Projecten ophalen mislukt.</p>;
  if (status === "empty") return <p>Er zijn nog geen projecten.</p>;

  return (
    <section aria-label="Projecten">
      <h2>Projecten</h2>
      {/* map maakt voor elk project één kaart; key laat React elke kaart herkennen */}
      {projects.map(project => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </section>
  );
}