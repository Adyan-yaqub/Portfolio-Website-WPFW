import { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { getProjects, createProject, updateProject, deleteProject} from "../api/projects.js";

export default function ProjectsPage() {
    const [projects, setProjects] = useState([]);
    const [status, setStatus] = useState("loading");
    const [showForm, setShowForm] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [message, setMessage] = useState("");

    const { canEdit } = useAuth();

    async function loadProjects(signal) {
        try {
            const data = await getProjects({ signal });

            if (signal?.aborted) return;

            setProjects(data);
            setStatus(data.length ? "success" : "empty");
        } catch (error) {
            if (signal?.aborted) return;

            console.error("Projecten ophalen mislukt:", error);
            setStatus("error");
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        loadProjects(controller.signal);
        return () => controller.abort();
    }, []);

    async function handleSave(project) {
        if (editingProject) {
            await updateProject(editingProject.id, project);
            setMessage("Project succesvol aangepast.");
        } else {
            await createProject(project);
            setMessage("Project succesvol toegevoegd.");
        }

        setEditingProject(null);
        setShowForm(false);
        await loadProjects();
    }

    async function handleDelete(id) {
        if (!window.confirm("Weet je zeker dat je dit project wilt verwijderen?")) {
            return;
        }

        try {
            await deleteProject(id);
            setMessage("Project succesvol verwijderd.");
            await loadProjects();
        } catch (error) {
            setMessage(error.message || "Verwijderen mislukt.");
        }
    }

    if (status === "loading") return <p role="status">Projecten laden...</p>;
    if (status === "error") return <p role="alert">Projecten ophalen mislukt.</p>;

    
    return (
        <section aria-label="Projecten">
            <h2>Projecten</h2>

            {canEdit && (
                <button type="button" onClick={() => {
                    setEditingProject(null);
                    setShowForm(!showForm);
                }}>
                    Project toevoegen
                </button>
            )}

            {message && <p role="status">{message}</p>}

            {showForm && canEdit && (
                <ProjectForm
                    onSave={handleSave}
                    onCancel={() => setShowForm(false)}
                />
            )}

            {editingProject && canEdit && (
                <ProjectForm
                    key={editingProject.id}
                    initialData={editingProject}
                    onSave={handleSave}
                    onCancel={() => setEditingProject(null)}
                />
            )}

            {status === "empty" && <p>Er zijn nog geen projecten.</p>}

            {projects.map(project => (
                <ProjectCard
                    key={project.id}
                    project={project}
                    canEdit={canEdit}
                    onEdit={() => {
                        setShowForm(false);
                        setEditingProject(project);
                    }}
                    onDelete={() => handleDelete(project.id)}
                />
            ))}
        </section>
    );
}
