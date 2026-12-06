import { Link } from "react-router";

export default function ProjectCard({ project, canEdit, onEdit, onDelete }) {
    return (
        <article className="kaart">
            <h3>{project.titel}</h3>
            <p>{project.beschrijving}</p>
            <p>Categorie: {project.categorie}</p>
            <p>Datum: {new Date(project.datum).toLocaleDateString("nl-NL")}</p>

            {project.gitHubUrl && (
                <p>
                    <a href={project.gitHubUrl} target="_blank"
                        rel="noreferrer">GitHub</a>
                </p>
            )}

            <Link to={`/projects/${project.id}`}>Bekijk project</Link>

            {canEdit && (
                <div>
                    <button type="button" onClick={onEdit}>Bewerken</button>
                    <button type="button" onClick={onDelete}>Verwijderen</button>
                </div>
            )}
        </article>
    );
}
