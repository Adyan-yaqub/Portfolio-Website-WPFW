import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

export default function ProjectPage() {
  // useParams leest het id uit het adres: bij /projects/2 is projectId "2" (tekst)
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading"); // loading, success, notfound of error

  // Dit effect draait opnieuw zodra projectId verandert (zie [projectId] onderaan).
  useEffect(() => {
    // Klik je snel van project 1 naar 2, dan kan het trage antwoord van 1 later
    // binnenkomen dan dat van 2. AbortController annuleert het oude verzoek,
    // zodat altijd het gekozen project zichtbaar blijft.
    const controller = new AbortController();

    async function load() {
      setStatus("loading");
      try {
        const response = await fetch("/projects.json", { signal: controller.signal });
        if (!response.ok) throw new Error("Ophalen mislukt");
        const data = await response.json();
        if (controller.signal.aborted) return;

        // Number() maakt van "2" het getal 2, zodat het gelijk is aan het id in de JSON
        const gevonden = data.find(p => p.id === Number(projectId));
        setProject(gevonden ?? null);
        setStatus(gevonden ? "success" : "notfound");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }

    load();
    return () => controller.abort(); // bij een nieuw id of als je de pagina verlaat
  }, [projectId]);

  if (status === "loading") return <p role="status">Project laden…</p>;
  if (status === "error") return <p role="alert">Project ophalen mislukt.</p>;
  if (status === "notfound") {
    return (
      <>
        <p>Project niet gevonden.</p>
        <Link to="/projects">Terug naar projecten</Link>
      </>
    );
  }

  return (
    <article>
      <h2>{project.titel}</h2>
      <p>{project.beschrijving}</p>
      <p>Categorie: {project.categorie}</p>
      <p>Datum: {new Date(project.datum).toLocaleDateString("nl-NL")}</p>
      <p><a href={project.gitHubUrl}>Bekijk op GitHub</a></p>
      <Link to="/projects">Terug naar projecten</Link>
    </article>
  );
}