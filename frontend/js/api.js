const API_BASE_URL = "http://127.0.0.1:8000/api";
const AUTH_TOKEN_KEY = "careertrack_auth_token";
const CURRENT_USER_KEY = "careertrack_current_user";

function getToken() {
    return sessionStorage.getItem(AUTH_TOKEN_KEY);
}

function setAuthSession(token, user) {
    sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function getCurrentUser() {
    try {
        return JSON.parse(sessionStorage.getItem(CURRENT_USER_KEY) || "null");
    } catch {
        return null;
    }
}

function clearAuthSession() {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    sessionStorage.removeItem(CURRENT_USER_KEY);
}

async function apiRequest(endpoint, options = {}) {
    const headers = {
        ...(options.headers || {})
    };

    if (options.body && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    const token = getToken();
    if (token) {
        headers.Authorization = `Token ${token}`;
    }

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });
    } catch (error) {
        throw new Error("Cannot connect to CareerTrack. Make sure the Django server is running.");
    }

    if (response.status === 401 && !endpoint.startsWith("/login/") && !endpoint.startsWith("/register/")) {
        clearAuthSession();
        window.location.href = "login.html";
        throw new Error("Your session has expired. Please log in again.");
    }

    if (response.status === 204) {
        return null;
    }

    const contentType = response.headers.get("content-type") || "";
    const result = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        let message = "The request could not be completed.";
        if (result && typeof result === "object") {
            if (result.error) {
                message = Array.isArray(result.error) ? result.error.join(" ") : result.error;
            } else {
                message = Object.entries(result)
                    .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(", ") : errors}`)
                    .join(" | ");
            }
        } else if (result) {
            message = result;
        }
        throw new Error(message);
    }

    return result;
}

function formatDate(value) {
    if (!value) return "—";
    return new Date(value + "T00:00:00").toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function statusClass(status) {
    return "status-" + String(status || "Applied").toLowerCase();
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[char]));
}

function safeURL(value) {
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol) ? url.href : "#";
    } catch {
        return "#";
    }
}
