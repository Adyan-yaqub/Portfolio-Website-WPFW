import { Link } from "react-router";

export default function BlogpostCard({ blogpost }) {
  return (
    <article className="kaart">
      <h3>{blogpost.titel}</h3>
      {/* new Date(...) maakt van de tekst een datum, bijvoorbeeld 1-1-2026 */}
      <p>
        Gepubliceerd:{" "}
        {new Date(blogpost.publicatiedatum).toLocaleDateString("nl-NL")}
      </p>
      <Link to={`/blogposts/${blogpost.id}`}>Lees blogpost</Link>
    </article>
  );
}