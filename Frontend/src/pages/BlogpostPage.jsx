import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

export default function BlogpostPage() {
  const { blogpostId } = useParams();
  const [blogpost, setBlogpost] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setStatus("loading");
      try {
        const response = await fetch("/blogposts.json", { signal: controller.signal });
        if (!response.ok) throw new Error("Ophalen mislukt");
        const data = await response.json();
        if (controller.signal.aborted) return;

        const gevonden = data.find(b => b.id === Number(blogpostId));
        setBlogpost(gevonden ?? null);
        setStatus(gevonden ? "success" : "notfound");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }

    load();
    return () => controller.abort();
  }, [blogpostId]);

  if (status === "loading") return <p role="status">Blogpost laden…</p>;
  if (status === "error") return <p role="alert">Blogpost ophalen mislukt.</p>;
  if (status === "notfound") {
    return (
      <>
        <p>Blogpost niet gevonden.</p>
        <Link to="/blogposts">Terug naar blogposts</Link>
      </>
    );
  }

  return (
    <article>
      <h2>{blogpost.titel}</h2>
      <p>
        Gepubliceerd:{" "}
        {new Date(blogpost.publicatiedatum).toLocaleDateString("nl-NL")}
      </p>
      <p>{blogpost.inhoud}</p>
      <Link to="/blogposts">Terug naar blogposts</Link>
    </article>
  );
}