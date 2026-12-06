import { useState } from "react";

export default function ProjectForm({ initialData, onSave, onCancel }) {
    const [form, setForm] = useState({
        titel: initialData?.titel || "",
        beschrijving: initialData?.beschrijving || "",
        categorie: initialData?.categorie || "",
        gitHubUrl: initialData?.gitHubUrl || "",
        datum: initialData?.datum?.slice(0, 10) || "",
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
                datum: `${form.datum}T00:00:00`,
            });
        } catch (error) {
            setError(error.message || "Opslaan mislukt.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h3>{initialData ? "Project aanpassen" : "Project toevoegen"}</h3>

            <label htmlFor="project-titel">Titel</label>
            <input id="project-titel" name="titel" value={form.titel}
                onChange={handleChange} required />

            <label htmlFor="project-beschrijving">Beschrijving</label>
            <textarea id="project-beschrijving" name="beschrijving"
                value={form.beschrijving} onChange={handleChange} required />

            <label htmlFor="project-categorie">Categorie</label>
            <input id="project-categorie" name="categorie"
                value={form.categorie} onChange={handleChange} required />

            <label htmlFor="project-github">GitHub URL</label>
            <input id="project-github" name="gitHubUrl" type="url"
                value={form.gitHubUrl} onChange={handleChange} />

            <label htmlFor="project-datum">Datum</label>
            <input id="project-datum" name="datum" type="date"
                value={form.datum} onChange={handleChange} required />

            {error && <p role="alert">{error}</p>}

            <button type="submit" disabled={saving}>
                {saving ? "Opslaan..." : "Opslaan"}
            </button>

            <button type="button" onClick={onCancel}>
                Annuleren
            </button>
        </form>
    );
}
