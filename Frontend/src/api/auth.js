import { apiRequest } from "./client";

export function registerUser(user) {
    return apiRequest("/api/Auth/register", {
        method: "POST",
        body: JSON.stringify(user),
    });
}

export function loginUser(user) {
    return apiRequest("/api/Auth/login", {
        method: "POST",
        body: JSON.stringify(user),
    });
}

export function logoutUser() {
    return apiRequest("/api/Auth/logout", {
        method: "POST",
    });
}

export function getCurrentUser() {
    return apiRequest("/api/Auth/me");
}
