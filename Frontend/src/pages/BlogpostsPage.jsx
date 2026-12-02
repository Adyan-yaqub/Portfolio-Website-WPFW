import { useEffect, useState } from "react";
import BlogpostCard from "../components/BlogpostCard.jsx";

export default function BlogpostsPage() {
  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/blogposts.json", { signal: controller.signal });
        if (!response.ok) throw new Error("Ophalen mislukt");
        const data = await response.json();
        if (controller.signal.aborted) return;
        setBlogposts(data);
        setStatus(data.length ? "success" : "empty");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }

    load();
    return () => controller.abort();
  }, []);

  if (status === "loading") return <p role="status">Blogposts laden…</p>;
  if (status === "error") return <p role="alert">Blogposts ophalen mislukt.</p>;
  if (status === "empty") return <p>Er zijn nog geen blogposts.</p>;

  return (
    <section aria-label="Blogposts">
      <h2>Blogposts</h2>
      {blogposts.map(blogpost => (
        <BlogpostCard key={blogpost.id} blogpost={blogpost} />
      ))}
    </section>
  );
}