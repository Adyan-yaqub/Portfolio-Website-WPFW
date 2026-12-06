import { Link } from "react-router";

export default function BlogpostCard({ blogpost, canEdit, onEdit, onDelete }) {
    return (
        <article className="kaart">
            <h3>{blogpost.titel}</h3>

            <p>
                Gepubliceerd:{" "}
                {new Date(blogpost.publicatiedatum).toLocaleDateString("nl-NL")}
            </p>

            <Link to={`/blogposts/${blogpost.id}`}>Lees blogpost</Link>

            {canEdit && (
                <div>
                    <button type="button" onClick={onEdit}>Bewerken</button>
                    <button type="button" onClick={onDelete}>Verwijderen</button>
                </div>
            )}
        </article>
    );
}
