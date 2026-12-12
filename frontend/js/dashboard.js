document.addEventListener("DOMContentLoaded", loadDashboard);

async function loadDashboard() {
    const recentBody = document.getElementById("recentApplications");
    const recentEmpty = document.getElementById("recentEmpty");
    const deadlineList = document.getElementById("deadlineList");
    const deadlineEmpty = document.getElementById("deadlineEmpty");

    try {
        const applications = await apiRequest("/applications/");

        const count = status =>
            applications.filter(item => item.status === status).length;

        document.getElementById("totalCount").textContent = applications.length;
        document.getElementById("interviewCount").textContent = count("Interview");
        document.getElementById("selectedCount").textContent = count("Selected");
        document.getElementById("rejectedCount").textContent = count("Rejected");

        const recentApplications = [...applications]
            .sort((a, b) => b.application_date.localeCompare(a.application_date))
            .slice(0, 5);

        if (recentApplications.length === 0) {
            recentEmpty.classList.remove("hidden");
        } else {
            recentEmpty.classList.add("hidden");
            recentBody.innerHTML = recentApplications.map(item => `
                <tr>
                    <td class="company-cell">
                        <strong>${escapeHTML(item.company)}</strong>
                        <small>${escapeHTML(item.role)}</small>
                    </td>
                    <td>${formatDate(item.application_date)}</td>
                    <td><span class="status ${statusClass(item.status)}">${escapeHTML(item.status)}</span></td>
                </tr>
            `).join("");
        }

        const today = new Date();
        const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

        const upcoming = applications
            .filter(item =>
                item.deadline &&
                item.deadline >= todayString &&
                item.status !== "Selected" &&
                item.status !== "Rejected"
            )
            .sort((a, b) => a.deadline.localeCompare(b.deadline))
            .slice(0, 4);

        if (upcoming.length === 0) {
            deadlineEmpty.classList.remove("hidden");
        } else {
            deadlineEmpty.classList.add("hidden");
            deadlineList.innerHTML = upcoming.map(item => {
                const date = new Date(item.deadline + "T00:00:00");
                return `
                    <div class="deadline-item">
                        <div class="date-chip">
                            <strong>${date.getDate()}</strong>
                            <small>${date.toLocaleDateString("en-IN", { month: "short" })}</small>
                        </div>
                        <div class="deadline-info">
                            <strong>${escapeHTML(item.company)}</strong>
                            <small>${escapeHTML(item.role)} · ${formatDate(item.deadline)}</small>
                        </div>
                    </div>
                `;
            }).join("");
        }
    } catch (error) {
        console.error("Dashboard error:", error);
        recentBody.innerHTML = "";
        deadlineList.innerHTML = "";
        recentEmpty.classList.remove("hidden");
        recentEmpty.querySelector("strong").textContent = "Unable to load applications";
        recentEmpty.querySelector("p").textContent = error.message;
        deadlineEmpty.classList.remove("hidden");
    }
}
