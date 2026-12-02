import { Link, Route, Routes } from "react-router";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";
import BlogpostsPage from "./pages/BlogpostsPage.jsx";
import BlogpostPage from "./pages/BlogpostPage.jsx";

export default function App() {
  return (
    <>
      <header>
        <h1>Portfolio Adyan Yaqub</h1>
        <nav aria-label="Hoofdnavigatie">
          <Link to="/projects">Projecten</Link>
          <Link to="/blogposts">Blogposts</Link>
        </nav>
      </header>

      <main>
        {/* Routes kiest de pagina die bij het adres in de browser past */}
        <Routes>
          <Route path="/" element={<ProjectsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectPage />} />
          <Route path="/blogposts" element={<BlogpostsPage />} />
          <Route path="/blogposts/:blogpostId" element={<BlogpostPage />} />
          <Route
            path="*"
            element={
              <p>
                Pagina niet gevonden. <Link to="/projects">Naar de projecten</Link>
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