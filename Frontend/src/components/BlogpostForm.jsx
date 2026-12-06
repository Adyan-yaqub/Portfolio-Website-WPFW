import { useState } from "react";

export default function BlogpostForm({ initialData, onSave, onCancel }) {
    const [form, setForm] = useState({
        titel: initialData?.titel || "",
        inhoud: initialData?.inhoud || "",
        publicatiedatum: initialData?.publicatiedatum?.slice(0, 10) || "",
    });

    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    function handleChange(event) {
        setForm({
            ...form,
            [event.target.name]: event.target.value,
        });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSaving(true);

        try {
            await onSave({
                ...form,
                publicatiedatum: `${form.publicatiedatum}T00:00:00`,
            });
        } catch (error) {
            setError(error.message || "Opslaan mislukt.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h3>{initialData ? "Blogpost aanpassen" : "Blogpost toevoegen"}</h3>

            <label htmlFor="blog-titel">Titel</label>
            <input id="blog-titel" name="titel" value={form.titel}
                onChange={handleChange} required />

            <label htmlFor="blog-inhoud">Inhoud</label>
            <textarea id="blog-inhoud" name="inhoud" value={form.inhoud}
                onChange={handleChange} required rows={6} />

            <label htmlFor="blog-datum">Publicatiedatum</label>
            <input id="blog-datum" name="publicatiedatum" type="date"
                value={form.publicatiedatum} onChange={handleChange} required />

            {error && <p role="alert">{error}</p>}

            <button type="submit" disabled={saving}>
                {saving ? "Opslaan..." : "Opslaan"}
            </button>

            <button type="button" onClick={onCancel}>Annuleren</button>
        </form>
    );
}
