document.addEventListener("DOMContentLoaded", () => {
    if (!getToken()) {
        window.location.href = "login.html";
        return;
    }

    const user = getCurrentUser();
    const name = user?.name || "Student";

    const nameElement = document.getElementById("userName");
    const avatarElement = document.getElementById("userAvatar");

    if (nameElement) nameElement.textContent = name;
    if (avatarElement) avatarElement.textContent = name.charAt(0).toUpperCase();

    const logout = document.getElementById("logoutLink");

    if (logout) {
        logout.addEventListener("click", async event => {
            event.preventDefault();
            logout.style.pointerEvents = "none";

            try {
                await apiRequest("/logout/", { method: "POST" });
            } catch (error) {
                console.error("Logout request failed:", error);
            } finally {
                clearAuthSession();
                window.location.href = "login.html";
            }
        });
    }
});
