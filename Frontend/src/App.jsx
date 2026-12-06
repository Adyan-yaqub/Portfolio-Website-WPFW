import { Link, Route, Routes, useNavigate } from "react-router";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";
import BlogpostsPage from "./pages/BlogpostsPage.jsx";
import BlogpostPage from "./pages/BlogpostPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import { useAuth } from "./auth/AuthContext.jsx";

export default function App() {
    const { user, isLoggedIn, loading, logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        try {
            await logout();
            navigate("/projects");
        } catch (error) {
            console.error("Uitloggen mislukt:", error);
        }
    }

    return (
        <>
            <header>
                <h1>Portfolio Website</h1>

                <nav aria-label="Hoofdnavigatie">
                    <Link to="/projects">Projecten</Link>{" "}
                    <Link to="/blogposts">Blogposts</Link>{" "}

                    {!loading && !isLoggedIn && (
                        <>
                            <Link to="/login">Inloggen</Link>{" "}
                            <Link to="/register">Registreren</Link>
                        </>
                    )}

                    {isLoggedIn && (
                        <>
                            <span>
                                {user.email} ({user.roles?.join(", ")})
                            </span>{" "}
                            <button type="button" onClick={handleLogout}>
                                Uitloggen
                            </button>
                        </>
                    )}
                </nav>
            </header>

            <main>
                <Routes>
                    <Route path="/" element={<ProjectsPage />} />
                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route path="/projects/:projectId" element={<ProjectPage />} />
                    <Route path="/blogposts" element={<BlogpostsPage />} />
                    <Route path="/blogposts/:blogpostId" element={<BlogpostPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route
                        path="*"
                        element={
                            <p>
                                Pagina niet gevonden.{" "}
                                <Link to="/projects">Naar de projecten</Link>
                            </p>
                        }
                    />
                </Routes>
            </main>

            <footer>
                © 2026 Adyan Yaqub · Software Engineering student aan De Haagse Hogeschool
            </footer>
        </>
    );
}
