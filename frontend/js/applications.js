let allApplications = [];

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");
    const applicationsTable = document.getElementById("applicationsTable");

    searchInput.addEventListener("input", renderApplications);
    statusFilter.addEventListener("change", renderApplications);

    applicationsTable.addEventListener("click", async event => {
        const button = event.target.closest('[data-action="delete"]');
        if (!button) return;

        const id = button.dataset.id;
        if (!confirm("Are you sure you want to delete this application?")) return;

        button.disabled = true;
        try {
            await apiRequest(`/applications/${id}/`, { method: "DELETE" });
            await loadApplications();
        } catch (error) {
            alert(error.message);
            button.disabled = false;
        }
    });

    loadApplications();
});

async function loadApplications() {
    const empty = document.getElementById("applicationsEmpty");
    const table = document.getElementById("applicationsTable");

    try {
        allApplications = await apiRequest("/applications/");
        renderApplications();
    } catch (error) {
        console.error("Applications error:", error);
        table.innerHTML = "";
        empty.classList.remove("hidden");
        empty.querySelector("strong").textContent = "Unable to load applications";
        empty.querySelector("p").textContent = error.message;
    }
}

function renderApplications() {
    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");
    const table = document.getElementById("applicationsTable");
    const empty = document.getElementById("applicationsEmpty");

    const query = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filtered = allApplications.filter(item => {
        const matchesText = `${item.company} ${item.role}`.toLowerCase().includes(query);
        const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
        return matchesText && matchesStatus;
    });

    document.getElementById("resultCount").textContent =
        `${filtered.length} application${filtered.length === 1 ? "" : "s"}`;

    if (filtered.length === 0) {
        table.innerHTML = "";
        empty.classList.remove("hidden");
        empty.querySelector("strong").textContent = allApplications.length === 0
            ? "No applications yet"
            : "No matching applications";
        empty.querySelector("p").textContent = allApplications.length === 0
            ? "Add your first opportunity to start tracking."
            : "Try changing your search or status filter.";
        return;
    }

    empty.classList.add("hidden");
    table.innerHTML = filtered.map(item => `
        <tr>
            <td class="company-cell">
                <strong>${escapeHTML(item.company)}</strong>
                <small>${escapeHTML(item.role)}</small>
            </td>
            <td>${escapeHTML(item.location || "—")}</td>
            <td>${formatDate(item.application_date)}</td>
            <td>${formatDate(item.deadline)}</td>
            <td><span class="status ${statusClass(item.status)}">${escapeHTML(item.status)}</span></td>
            <td>
                <a class="text-link" href="add-application.html?id=${encodeURIComponent(item.id)}">Edit</a>
                <button type="button" class="text-link" data-action="delete" data-id="${item.id}">Delete</button>
            </td>
        </tr>
    `).join("");
}
