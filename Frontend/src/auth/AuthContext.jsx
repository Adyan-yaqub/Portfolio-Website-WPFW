import { createContext, useContext, useEffect, useState } from "react";
import {
    getCurrentUser,
    loginUser,
    logoutUser
} from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    async function refreshUser() {
        try {
            const data = await getCurrentUser();
            console.log("Huidige gebruiker:", data);
            setUser(data);
        } catch (error) {
            console.log("Geen ingelogde gebruiker:", error);
            setUser(null);
        }
    }

    useEffect(() => {
        async function checkUser() {
            await refreshUser();
            setLoading(false);
        }

        checkUser();
    }, []);

    async function login(email, password) {
        await loginUser({ email, password });
        await refreshUser();
    }

    async function logout() {
        await logoutUser();
        setUser(null);
    }

    const isLoggedIn = user !== null;

    const canEdit = user?.roles?.some(
        role => role === "Editor" || role === "Admin"
    ) ?? false;

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isLoggedIn,
                canEdit,
                login,
                logout,
                refreshUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
