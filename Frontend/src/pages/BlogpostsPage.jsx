import { useEffect, useState } from "react";
import BlogpostCard from "../components/BlogpostCard.jsx";
import BlogpostForm from "../components/BlogpostForm.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import {
    getBlogposts,
    createBlogpost,
    updateBlogpost,
    deleteBlogpost
} from "../api/blogposts.js";

export default function BlogpostsPage() {
    const [blogposts, setBlogposts] = useState([]);
    const [status, setStatus] = useState("loading");
    const [showForm, setShowForm] = useState(false);
    const [editingBlogpost, setEditingBlogpost] = useState(null);
    const [message, setMessage] = useState("");

    const { canEdit } = useAuth();

    async function loadBlogposts(signal) {
        try {
            const data = await getBlogposts({ signal });

            if (signal?.aborted) return;

            setBlogposts(data);
            setStatus(data.length ? "success" : "empty");
        } catch (error) {
            if (signal?.aborted) return;

            console.error("Blogposts ophalen mislukt:", error);
            setStatus("error");
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        loadBlogposts(controller.signal);
        return () => controller.abort();
    }, []);

    async function handleSave(blogpost) {
        if (editingBlogpost) {
            await updateBlogpost(editingBlogpost.id, blogpost);
            setMessage("Blogpost succesvol aangepast.");
        } else {
            await createBlogpost(blogpost);
            setMessage("Blogpost succesvol toegevoegd.");
        }

        setEditingBlogpost(null);
        setShowForm(false);
        await loadBlogposts();
    }

    async function handleDelete(id) {
        if (!window.confirm("Weet je zeker dat je deze blogpost wilt verwijderen?")) {
            return;
        }

        try {
            await deleteBlogpost(id);
            setMessage("Blogpost succesvol verwijderd.");
            await loadBlogposts();
        } catch (error) {
            setMessage(error.message || "Verwijderen mislukt.");
        }
    }

    if (status === "loading") return <p role="status">Blogposts laden...</p>;
    if (status === "error") return <p role="alert">Blogposts ophalen mislukt.</p>;

    return (
        <section aria-label="Blogposts">
            <h2>Blogposts</h2>

            {canEdit && (
                <button type="button" onClick={() => {
                    setEditingBlogpost(null);
                    setShowForm(!showForm);
                }}>
                    Blogpost toevoegen
                </button>
            )}

            {message && <p role="status">{message}</p>}

            {showForm && canEdit && (
                <BlogpostForm
                    onSave={handleSave}
                    onCancel={() => setShowForm(false)}
                />
            )}

            {editingBlogpost && canEdit && (
                <BlogpostForm
                    key={editingBlogpost.id}
                    initialData={editingBlogpost}
                    onSave={handleSave}
                    onCancel={() => setEditingBlogpost(null)}
                />
            )}

            {status === "empty" && <p>Er zijn nog geen blogposts.</p>}

            {blogposts.map(blogpost => (
                <BlogpostCard
                    key={blogpost.id}
                    blogpost={blogpost}
                    canEdit={canEdit}
                    onEdit={() => {
                        setShowForm(false);
                        setEditingBlogpost(blogpost);
                    }}
                    onDelete={() => handleDelete(blogpost.id)}
                />
            ))}
        </section>
    );
}
