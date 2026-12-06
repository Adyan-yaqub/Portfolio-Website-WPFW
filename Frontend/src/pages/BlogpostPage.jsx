import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getBlogpost } from "../api/blogposts.js";

export default function BlogpostPage() {
    const { blogpostId } = useParams();
    const [blogpost, setBlogpost] = useState(null);
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            setStatus("loading");

            try {
                const data = await getBlogpost(blogpostId, {
                    signal: controller.signal
                });

                if (controller.signal.aborted) return;

                setBlogpost(data);
                setStatus("success");
            } catch (error) {
                if (controller.signal.aborted) return;

                if (error.status === 404) {
                    setStatus("notfound");
                } else {
                    console.error("Blogpost ophalen mislukt:", error);
                    setStatus("error");
                }
            }
        }

        load();

        return () => controller.abort();
    }, [blogpostId]);

    if (status === "loading") return <p role="status">Blogpost laden...</p>;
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
