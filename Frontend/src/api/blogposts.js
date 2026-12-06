import { apiRequest } from "./client";

export function getBlogposts(options = {}) {
    return apiRequest("/api/Blogpost", options);
}

export function getBlogpost(id, options = {}) {
    return apiRequest(`/api/Blogpost/${id}`, options);
}

export function createBlogpost(blogpost) {
    return apiRequest("/api/Blogpost", {
        method: "POST",
        body: JSON.stringify(blogpost),
    });
}

export function updateBlogpost(id, blogpost) {
    return apiRequest(`/api/Blogpost/${id}`, {
        method: "PUT",
        body: JSON.stringify(blogpost),
    });
}

export function deleteBlogpost(id) {
    return apiRequest(`/api/Blogpost/${id}`, {
        method: "DELETE",
    });
}
