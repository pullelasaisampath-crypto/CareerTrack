document.addEventListener("DOMContentLoaded", async () => {
    const id = new URLSearchParams(window.location.search).get("id");
    const container = document.getElementById("detailsContent");

    if (!id) return;

    try {
        const item = await apiRequest(`/applications/${id}/`);

        container.innerHTML = `
            <div class="detail-header">
                <div>
                    <h2>${escapeHTML(item.company)}</h2>
                    <p>${escapeHTML(item.role)} · ${escapeHTML(item.location || "Location not specified")}</p>
                </div>
                <div class="details-actions">
                    <a class="button button-secondary" href="add-application.html?id=${encodeURIComponent(item.id)}">Edit</a>
                    <span class="status ${statusClass(item.status)}">${escapeHTML(item.status)}</span>
                </div>
            </div>
            <div class="detail-grid">
                <div class="detail-item"><small>Application date</small><strong>${formatDate(item.application_date)}</strong></div>
                <div class="detail-item"><small>Deadline</small><strong>${formatDate(item.deadline)}</strong></div>
                <div class="detail-item"><small>Monthly stipend</small><strong>${item.stipend ? "₹" + Number(item.stipend).toLocaleString("en-IN") : "Not specified"}</strong></div>
                <div class="detail-item"><small>Job posting</small>${item.job_link ? `<a href="${safeURL(item.job_link)}" target="_blank" rel="noopener noreferrer">Open job posting ↗</a>` : "<strong>Not provided</strong>"}</div>
            </div>
            <div class="detail-notes"><div class="detail-item"><small>Notes</small><p>${escapeHTML(item.notes || "No notes added.")}</p></div></div>
            <div class="detail-controls">
                <label for="detailStatus">Update status</label>
                <select id="detailStatus">
                    <option>Applied</option><option>Assessment</option><option>Interview</option><option>Selected</option><option>Rejected</option>
                </select>
                <button class="button button-primary" id="updateStatus">Save status</button>
                <button class="danger-button" id="deleteDetail">Delete application</button>
            </div>
        `;

        document.getElementById("detailStatus").value = item.status;

        document.getElementById("updateStatus").addEventListener("click", async () => {
            const button = document.getElementById("updateStatus");
            button.disabled = true;
            try {
                item.status = document.getElementById("detailStatus").value;
                await apiRequest(`/applications/${id}/`, {
                    method: "PUT",
                    body: JSON.stringify({
                        company: item.company,
                        role: item.role,
                        location: item.location || "",
                        application_date: item.application_date,
                        deadline: item.deadline,
                        stipend: item.stipend,
                        status: item.status,
                        job_link: item.job_link || "",
                        notes: item.notes || ""
                    })
                });
                window.location.reload();
            } catch (error) {
                alert(error.message);
                button.disabled = false;
            }
        });

        document.getElementById("deleteDetail").addEventListener("click", async () => {
            if (!confirm("Delete this application?")) return;
            try {
                await apiRequest(`/applications/${id}/`, { method: "DELETE" });
                window.location.href = "applications.html";
            } catch (error) {
                alert(error.message);
            }
        });
    } catch (error) {
        container.innerHTML = `
            <div class="empty-state">
                <strong>Unable to load application</strong>
                <p>${escapeHTML(error.message)}</p>
                <a class="button button-primary" href="applications.html">View applications</a>
            </div>
        `;
    }
});
