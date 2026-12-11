import { Link, Route, Routes, useNavigate } from "react-router";
import {useState} from "react";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";
import BlogpostsPage from "./pages/BlogpostsPage.jsx";
import BlogpostPage from "./pages/BlogpostPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import { useAuth } from "./auth/AuthContext.jsx";
import Weather from "./components/Weather";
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
             <Weather />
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
    const [naam, setNaam] = useState("");
    const [email, setEmail] = useState("");
    const [onderwerp, setOnderwerp] = useState("");
    const [bericht, setBericht] = useState("");
    const [fouten, setFouten] = useState({});
    const [status, setStatus] = useState("");

    function handleSubmit(event) {
        event.preventDefault();

        const nieuweFouten = {};

        if (!naam.trim()) {
            nieuweFouten.naam = "Vul je naam in.";
        }

        if (!email.trim()) {
            nieuweFouten.email = "Vul je e-mailadres in.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            nieuweFouten.email = "Vul een geldig e-mailadres in.";
        }

        if (!bericht.trim()) {
            nieuweFouten.bericht = "Vul een bericht in.";
        } else if (bericht.trim().length < 10) {
            nieuweFouten.bericht = "Je bericht moet minimaal 10 tekens bevatten.";
        }

        setFouten(nieuweFouten);

        if (Object.keys(nieuweFouten).length > 0) {
            setStatus("Controleer de verplichte velden.");
            return;
        }

        setStatus(
            "Het formulier is ingevuld. Het daadwerkelijk versturen van berichten moet nog gekoppeld worden."
        );
    }

    return (
        <>
            <section className="intro">
                <h1>Contact</h1>
                <p>
                    Heb je een vraag of wil je contact opnemen?
                    Vul dan het formulier hieronder in.
                </p>
            </section>

            <section className="formulier" aria-labelledby="formulier-titel">
                <h2 id="formulier-titel">Stuur een bericht</h2>
                <h5>Velden met een * zijn verplicht</h5>

                <form
                    className="formulier"
                    id="contactformulier"
                    onSubmit={handleSubmit}
                    noValidate
                >
                    <div className="formulier-controle">
                        <label htmlFor="naam">Naam*</label>
                        <input
                            type="text"
                            id="naam"
                            name="naam"
                            placeholder="Jan"
                            value={naam}
                            onChange={(e) => setNaam(e.target.value)}
                            required
                            aria-describedby="naam-fout"
                            aria-invalid={Boolean(fouten.naam)}
                        />
                        <small id="naam-fout" role="alert">
                            {fouten.naam}
                        </small>
                    </div>

                    <div className="formulier-controle">
                        <label htmlFor="email">E-mailadres*</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="jan@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            aria-describedby="email-fout"
                            aria-invalid={Boolean(fouten.email)}
                        />
                        <small id="email-fout" role="alert">
                            {fouten.email}
                        </small>
                    </div>

                    <div className="formulier-controle">
                        <label htmlFor="onderwerp">Onderwerp</label>
                        <input
                            type="text"
                            id="onderwerp"
                            name="onderwerp"
                            placeholder="Waar gaat je vraag over?"
                            value={onderwerp}
                            onChange={(e) => setOnderwerp(e.target.value)}
                        />
                    </div>

                    <div className="formulier-controle">
                        <label htmlFor="bericht">Bericht*</label>
                        <textarea
                            id="bericht"
                            name="bericht"
                            placeholder="Typ hier je bericht..."
                            value={bericht}
                            onChange={(e) => setBericht(e.target.value)}
                            required
                            minLength={10}
                            aria-describedby="bericht-fout"
                            aria-invalid={Boolean(fouten.bericht)}
                        />
                        <small id="bericht-fout" role="alert">
                            {fouten.bericht}
                        </small>
                    </div>

                    <button type="submit">Versturen</button>

                    <p role="status" aria-live="polite">
                        {status}
                    </p>
                </form>
            </section>
        </>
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

                <footer className="voettekst">

    <nav aria-label="Contact en sociale media" className="voettekst-links">
        <ul>
            <li>
                <a href="mailto:yaqubadyan@gmail.com">E-mail</a>
            </li>
            <li>
                <a
                    href="https://nl.linkedin.com/in/adyan-yaqub-0ba299218"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    LinkedIn
                </a>
            </li>
            <li>
                <a
                    href="https://github.com/adyan-yaqub"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    GitHub
                </a>
            </li>
        </ul>
    </nav>
</footer>
            </footer>
        </>
    );
}
