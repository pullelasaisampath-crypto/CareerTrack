document.addEventListener("DOMContentLoaded", () => {
    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");

    if (getToken()) {
        window.location.href = "index.html";
        return;
    }

    if (registerForm) {
        registerForm.addEventListener("submit", async event => {
            event.preventDefault();

            const message = document.getElementById("authMessage");
            const button = registerForm.querySelector('button[type="submit"]');

            const name = document.getElementById("registerName").value.trim();
            const email = document.getElementById("registerEmail").value.trim().toLowerCase();
            const password = document.getElementById("registerPassword").value;

            message.textContent = "";
            button.disabled = true;
            button.textContent = "Creating account...";

            try {
                const result = await apiRequest("/register/", {
                    method: "POST",
                    body: JSON.stringify({ name, email, password })
                });

                setAuthSession(result.token, result.user);
                window.location.href = "index.html";
            } catch (error) {
                message.textContent = error.message;
                message.style.color = "#c64e5b";
                button.disabled = false;
                button.textContent = "Create account";
            }
        });
    }

    if (loginForm) {
        loginForm.addEventListener("submit", async event => {
            event.preventDefault();

            const message = document.getElementById("authMessage");
            const button = loginForm.querySelector('button[type="submit"]');

            const email = document.getElementById("loginEmail").value.trim().toLowerCase();
            const password = document.getElementById("loginPassword").value;

            message.textContent = "";
            button.disabled = true;
            button.textContent = "Signing in...";

            try {
                const result = await apiRequest("/login/", {
                    method: "POST",
                    body: JSON.stringify({ email, password })
                });

                setAuthSession(result.token, result.user);
                window.location.href = "index.html";
            } catch (error) {
                message.textContent = error.message;
                message.style.color = "#c64e5b";
                button.disabled = false;
                button.textContent = "Sign in";
            }
        });
    }
});
