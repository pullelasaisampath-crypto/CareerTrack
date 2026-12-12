document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("applicationForm");
    const message = document.getElementById("formMessage");
    const saveButton = document.getElementById("saveButton");
    const params = new URLSearchParams(window.location.search);
    const editId = params.get("id");

    async function loadApplication() {
        try {
            const item = await apiRequest(`/applications/${editId}/`);

            document.getElementById("formPageTitle").textContent = "Edit application";
            document.querySelector(".welcome-row h2").innerHTML =
                "Update opportunity<span class='accent'>.</span>";
            saveButton.textContent = "Update application";

            document.getElementById("company").value = item.company;
            document.getElementById("role").value = item.role;
            document.getElementById("location").value = item.location || "";
            document.getElementById("stipend").value = item.stipend ?? "";
            document.getElementById("appliedDate").value = item.application_date;
            document.getElementById("deadline").value = item.deadline || "";
            document.getElementById("status").value = item.status;
            document.getElementById("jobLink").value = item.job_link || "";
            document.getElementById("notes").value = item.notes || "";
        } catch (error) {
            message.textContent = error.message;
            message.style.color = "#c64e5b";
            saveButton.disabled = true;
        }
    }

    if (!editId) {
        document.getElementById("appliedDate").value =
            new Date().toISOString().slice(0, 10);
    } else {
        loadApplication();
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const data = Object.fromEntries(new FormData(form).entries());

        if (data.deadline && data.deadline < data.appliedDate) {
            message.textContent = "Deadline cannot be earlier than the application date.";
            message.style.color = "#c64e5b";
            return;
        }

        const applicationData = {
            company: data.company.trim(),
            role: data.role.trim(),
            location: data.location.trim(),
            application_date: data.appliedDate,
            deadline: data.deadline || null,
            stipend: data.stipend || null,
            status: data.status,
            job_link: data.jobLink.trim(),
            notes: data.notes.trim()
        };

        saveButton.disabled = true;
        saveButton.textContent = editId ? "Updating..." : "Saving...";
        message.textContent = "";

        try {
            await apiRequest(
                editId ? `/applications/${editId}/` : "/applications/",
                {
                    method: editId ? "PUT" : "POST",
                    body: JSON.stringify(applicationData)
                }
            );

            message.style.color = "#16845b";
            message.textContent = editId
                ? "Application updated successfully. Redirecting..."
                : "Application saved successfully. Redirecting...";

            setTimeout(() => {
                window.location.href = "applications.html";
            }, 700);
        } catch (error) {
            message.style.color = "#c64e5b";
            message.textContent = error.message;
            saveButton.disabled = false;
            saveButton.textContent = editId ? "Update application" : "Save application";
        }
    });
});
