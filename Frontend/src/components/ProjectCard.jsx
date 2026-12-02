import { Link } from "react-router";

export default function ProjectCard({ project }) {
  return (
    <article className="kaart">
      <h3>{project.titel}</h3>
      <p>Categorie: {project.categorie}</p>
      <Link to={`/projects/${project.id}`}>Bekijk project</Link>
    </article>
  );
}