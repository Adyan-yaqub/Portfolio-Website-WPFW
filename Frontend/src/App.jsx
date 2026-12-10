import { Link, Route, Routes, useNavigate } from "react-router";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";
import BlogpostsPage from "./pages/BlogpostsPage.jsx";
import BlogpostPage from "./pages/BlogpostPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import { useAuth } from "./auth/AuthContext.jsx";
import logo from "../logo.png";


function HomePage() {
    return (
        <section className="Voorpagina">
            <h1>Welkom!</h1>

            <p>
                Op mijn website is onder meer mijn projecten, blogs en wie ik
                ben te zien. Daarnaast kunt u contact met mij opnemen.
            </p>

            <section aria-label="Weergegevens">
                <h2>Het weer</h2>
                <p id="weer-text">
                    Weergegevens worden geladen...
                </p>
            </section>
        </section>
    );
}

// Tijdelijke pagina totdat de oorspronkelijke inhoud is omgezet
function WhoamiPage() {
    return (
        <>
       <main>

        <section class="Hoofdtitel" aria-labelledby="hoofdtitel">
            <h1 class="Hoofdtitel">Welkom, ik ben Adyan Yaqub.</h1>

            <p>
                Ik ben momenteel tweedejaars ICT-student Software Engineering aan
                De Haagse Hogeschool. Naast mijn studie vind ik het leuk om te sporten en vind het leuk om series of
                films op Netflix te kijken.
            </p>


        </section>



    </main>
    </>
    );
}

// Tijdelijke pagina totdat de oorspronkelijke inhoud is omgezet
function ContactPage() {
    return (
        <section>
            <h1>Contactformulier</h1>
            <p>De oorspronkelijke inhoud van deze pagina wordt nog omgezet.</p>
        </section>
    );
}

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
                <Link to="/" aria-label="Naar de startpagina">
                    <img id="Logo" src={logo} alt="Logo van mijn portfolio" />
                </Link>

                <nav className="Navigatie" aria-label="Hoofdnavigatie">
                    <Link to="/">Startpagina</Link>
                    <Link to="/whoami">Whoami</Link>
                    <Link to="/projects">Projecten</Link>
                    <Link to="/blogposts">Blog</Link>
                    <Link to="/contact">Contactformulier</Link>

                    {!loading && !isLoggedIn && (
                        <>
                            <Link to="/login">Inloggen</Link>
                            <Link to="/register">Registreren</Link>
                        </>
                    )}

                    {isLoggedIn && (
                        <>
                            <span>
                                {user.email} ({user.roles?.join(", ")})
                            </span>

                            <button type="button" onClick={handleLogout}>
                                Uitloggen
                            </button>
                        </>
                    )}
                </nav>
            </header>

            <main>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/whoami" element={<WhoamiPage />} />

                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route
                        path="/projects/:projectId"
                        element={<ProjectPage />}
                    />

                    <Route path="/blogposts" element={<BlogpostsPage />} />
                    <Route
                        path="/blogposts/:blogpostId"
                        element={<BlogpostPage />}
                    />

                    <Route path="/contact" element={<ContactPage />} />

                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/login" element={<LoginPage />} />

                    <Route
                        path="*"
                        element={
                            <p>
                                Pagina niet gevonden.{" "}
                                <Link to="/">Naar de startpagina</Link>
                            </p>
                        }
                    />
                </Routes>
            </main>

            <footer className="voettekst">
                <p>
                    © 2026 Adyan Yaqub · Software Engineering student aan
                    De Haagse Hogeschool
                </p>
            </footer>
        </>
    );
}
