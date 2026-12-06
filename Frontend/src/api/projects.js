import { apiRequest } from "./client";

export function getProjects(options = {}) {
    return apiRequest("/api/Project", options);
}

export function getProject(id, options = {}) {
    return apiRequest(`/api/Project/${id}`, options);
}

export function createProject(project) {
    return apiRequest("/api/Project", {
        method: "POST",
        body: JSON.stringify(project),
    });
}

export function updateProject(id, project) {
    return apiRequest(`/api/Project/${id}`, {
        method: "PUT",
        body: JSON.stringify(project),
    });
}

export function deleteProject(id) {
    return apiRequest(`/api/Project/${id}`, {
        method: "DELETE",
    });
}
