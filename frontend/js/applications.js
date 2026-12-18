
let allApplications = [];

const APPLICATION_STATUSES = [
    "Applied",
    "Assessment",
    "Interview",
    "Selected",
    "Rejected"
];

let currentView = "table";

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");
    const applicationsTable = document.getElementById("applicationsTable");

    searchInput.addEventListener("input", renderApplications);
    statusFilter.addEventListener("change", renderApplications);

    document.querySelectorAll(".view-button").forEach(button => {
        button.addEventListener("click", () => {
            switchView(button.dataset.view);
        });
    });

    applicationsTable.addEventListener("click", handleDelete);

    document.getElementById("pipelineView").addEventListener("click", handleDelete);

    document.getElementById("pipelineView").addEventListener("change", handleStatusChange);

    loadApplications();
});

function switchView(view) {
    currentView = view;

    document.getElementById("tableView").classList.toggle("hidden", view !== "table");
    document.getElementById("pipelineView").classList.toggle("hidden", view !== "pipeline");

    document.querySelectorAll(".view-button").forEach(button => {
        const active = button.dataset.view === view;

        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
    });
}

async function loadApplications() {
    const empty = document.getElementById("applicationsEmpty");
    const table = document.getElementById("applicationsTable");

    try {
        allApplications = await apiRequest("/applications/");

        renderApplications();

    } catch (error) {
        console.error("Applications error:", error);

        table.innerHTML = "";
        document.getElementById("pipelineView").classList.add("hidden");
        document.getElementById("tableView").classList.remove("hidden");

        empty.classList.remove("hidden");
        empty.querySelector("strong").textContent = "Unable to load applications";
        empty.querySelector("p").textContent = error.message;
    }
}

function getFilteredApplications() {
    const query = document.getElementById("searchInput").value.trim().toLowerCase();
    const selectedStatus = document.getElementById("statusFilter").value;

    return allApplications.filter(item => {
        const matchesText = `${item.company} ${item.role} ${item.location || ""}`
            .toLowerCase()
            .includes(query);

        const matchesStatus =
            selectedStatus === "All" || item.status === selectedStatus;

        return matchesText && matchesStatus;
    });
}

function renderApplications() {
    const filtered = getFilteredApplications();

    document.getElementById("resultCount").textContent =
        `${filtered.length} application${filtered.length === 1 ? "" : "s"}`;

    renderTable(filtered);
    renderPipeline(filtered);

    const empty = document.getElementById("applicationsEmpty");

    if (filtered.length === 0) {
        empty.classList.remove("hidden");

        empty.querySelector("strong").textContent =
            allApplications.length === 0
                ? "No applications yet"
                : "No matching applications";

        empty.querySelector("p").textContent =
            allApplications.length === 0
                ? "Add your first opportunity to start tracking."
                : "Try changing your search or status filter.";
    } else {
        empty.classList.add("hidden");
    }
}

function renderTable(applications) {
    const table = document.getElementById("applicationsTable");

    table.innerHTML = applications.map(item => `
        <tr>
            <td class="company-cell">
                <strong>${escapeHTML(item.company)}</strong>
                <small>${escapeHTML(item.role)}</small>
            </td>

            <td>${escapeHTML(item.location || "—")}</td>

            <td>${formatDate(item.application_date)}</td>

            <td>${formatDate(item.deadline)}</td>

            <td>
                <span class="status ${statusClass(item.status)}">
                    ${escapeHTML(item.status)}
                </span>
            </td>

            <td>
                <div class="row-actions">
                    <a class="text-link"
                       href="add-application.html?id=${encodeURIComponent(item.id)}">
                        Edit
                    </a>

                    <button
                        type="button"
                        class="text-link"
                        data-action="delete"
                        data-id="${escapeHTML(item.id)}"
                    >
                        Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

function renderPipeline(applications) {
    APPLICATION_STATUSES.forEach(status => {
        const key = status.toLowerCase();
        const cardsContainer = document.getElementById(`cards${status}`);
        const countElement = document.getElementById(`count${status}`);

        const statusApplications = applications.filter(
            item => item.status === status
        );

        countElement.textContent = statusApplications.length;

        if (statusApplications.length === 0) {
            cardsContainer.innerHTML = `
                <div class="pipeline-empty">
                    No applications
                </div>
            `;
            return;
        }

        cardsContainer.innerHTML = statusApplications.map(item => `
            <article class="pipeline-card">

                <div class="pipeline-card-top">
                    <strong>${escapeHTML(item.company)}</strong>
                    <span class="pipeline-card-indicator ${key}-indicator"></span>
                </div>

                <p class="pipeline-role">${escapeHTML(item.role)}</p>

                <div class="pipeline-details">
                    <span>⌖ ${escapeHTML(item.location || "Location not specified")}</span>
                    <span>Deadline: ${formatDate(item.deadline)}</span>
                </div>

                <label class="pipeline-status-label">
                    Change status
                </label>

                <select
                    class="pipeline-status-select"
                    data-action="change-status"
                    data-id="${escapeHTML(item.id)}"
                    aria-label="Change status for ${escapeHTML(item.company)}"
                >
                    ${APPLICATION_STATUSES.map(option => `
                        <option value="${option}" ${item.status === option ? "selected" : ""}>
                            ${option}
                        </option>
                    `).join("")}
                </select>

                <div class="pipeline-actions">
                    <a class="text-link"
                       href="add-application.html?id=${encodeURIComponent(item.id)}">
                        Edit
                    </a>

                    <button
                        type="button"
                        class="text-link"
                        data-action="delete"
                        data-id="${escapeHTML(item.id)}"
                    >
                        Delete
                    </button>
                </div>

            </article>
        `).join("");
    });
}

async function handleStatusChange(event) {
    const select = event.target.closest('[data-action="change-status"]');

    if (!select) return;

    const id = select.dataset.id;
    const newStatus = select.value;

    const application = allApplications.find(
        item => String(item.id) === String(id)
    );

    if (!application) return;

    const previousStatus = application.status;

    if (newStatus === previousStatus) return;

    select.disabled = true;

    const payload = {
        company: application.company,
        role: application.role,
        location: application.location,
        application_date: application.application_date,
        deadline: application.deadline,
        stipend: application.stipend,
        status: newStatus,
        job_link: application.job_link,
        notes: application.notes
    };

    try {
        const updatedApplication = await apiRequest(`/applications/${id}/`, {
            method: "PUT",
            body: JSON.stringify(payload)
        });

        allApplications = allApplications.map(item =>
            String(item.id) === String(id) ? updatedApplication : item
        );

        renderApplications();

    } catch (error) {
        alert(`Unable to update status: ${error.message}`);

        select.value = previousStatus;
        select.disabled = false;
    }
}

async function handleDelete(event) {
    const button = event.target.closest('[data-action="delete"]');

    if (!button) return;

    const id = button.dataset.id;

    if (!confirm("Are you sure you want to delete this application?")) {
        return;
    }

    button.disabled = true;

    try {
        await apiRequest(`/applications/${id}/`, {
            method: "DELETE"
        });

        await loadApplications();

    } catch (error) {
        alert(error.message);
        button.disabled = false;
    }
}
