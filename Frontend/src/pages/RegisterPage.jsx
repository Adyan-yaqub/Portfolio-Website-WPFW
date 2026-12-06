import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { registerUser } from "../api/auth.js";

export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);

        try {
            await registerUser({ email, password });
            setMessage("Registratie gelukt! Je kunt nu inloggen.");
            setTimeout(() => navigate("/login"), 1200);
        } catch (error) {
            setError(error.message || "Registreren mislukt.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section>
            <h2>Registreren</h2>

            <form onSubmit={handleSubmit}>
                <label htmlFor="email">E-mailadres</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                />

                <label htmlFor="password">Wachtwoord</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
                    required
                />

                {message && <p role="status">{message}</p>}
                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Bezig..." : "Registreren"}
                </button>
            </form>

            <p>Heb je al een account? <Link to="/login">Inloggen</Link></p>
        </section>
    );
}
