import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getProject } from "../api/projects.js";

export default function ProjectPage() {
    const { projectId } = useParams();
    const [project, setProject] = useState(null);
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            setStatus("loading");

            try {
                const data = await getProject(projectId, {
                    signal: controller.signal
                });

                if (controller.signal.aborted) return;

                setProject(data);
                setStatus("success");
            } catch (error) {
                if (controller.signal.aborted) return;

                if (error.status === 404) {
                    setStatus("notfound");
                } else {
                    console.error("Project ophalen mislukt:", error);
                    setStatus("error");
                }
            }
        }

        load();

        return () => controller.abort();
    }, [projectId]);

    if (status === "loading") return <p role="status">Project laden...</p>;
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
            <p>
                Datum: {new Date(project.datum).toLocaleDateString("nl-NL")}
            </p>

            {project.gitHubUrl && (
                <p>
                    <a href={project.gitHubUrl} target="_blank" rel="noreferrer">
                        Bekijk op GitHub
                    </a>
                </p>
            )}

            <Link to="/projects">Terug naar projecten</Link>
        </article>
    );
}
