
document.addEventListener("DOMContentLoaded", loadDashboard);

const DASHBOARD_STATUSES = [
    { name: "Applied", color: "#5478e8" },
    { name: "Assessment", color: "#e6a83e" },
    { name: "Interview", color: "#9467d5" },
    { name: "Selected", color: "#25a475" },
    { name: "Rejected", color: "#d65d68" }
];

async function loadDashboard() {
    const recentBody = document.getElementById("recentApplications");
    const recentEmpty = document.getElementById("recentEmpty");
    const deadlineList = document.getElementById("deadlineList");
    const deadlineEmpty = document.getElementById("deadlineEmpty");

    try {
        const applications = await apiRequest("/applications/");

        if (!Array.isArray(applications)) {
            throw new Error("The application data format is incorrect.");
        }

        updateStatistics(applications);
        renderStatusChart(applications);
        renderMonthlyChart(applications);
        renderRecentApplications(applications, recentBody, recentEmpty);
        renderUpcomingDeadlines(applications, deadlineList, deadlineEmpty);

    } catch (error) {
        console.error("Dashboard error:", error);

        recentBody.innerHTML = "";
        deadlineList.innerHTML = "";

        recentEmpty.classList.remove("hidden");
        recentEmpty.querySelector("strong").textContent =
            "Unable to load applications";
        recentEmpty.querySelector("p").textContent = error.message;

        deadlineEmpty.classList.remove("hidden");
        deadlineEmpty.querySelector("strong").textContent =
            "Deadlines unavailable";
        deadlineEmpty.querySelector("p").textContent =
            "Check your connection and try again.";

        document.getElementById("statusLegend").innerHTML =
            '<p class="chart-empty">Analytics unavailable.</p>';

        document.getElementById("monthlyChart").innerHTML =
            '<p class="chart-empty">Analytics unavailable.</p>';
    }
}

/* =========================
   STATISTICS
========================= */

function getStatusCount(applications, status) {
    return applications.filter(
        item => String(item.status || "").toLowerCase() === status.toLowerCase()
    ).length;
}

function updateStatistics(applications) {
    const total = applications.length;
    const interviews = getStatusCount(applications, "Interview");
    const selected = getStatusCount(applications, "Selected");
    const rejected = getStatusCount(applications, "Rejected");

    const active = total - selected - rejected;
    const selectionRate = total > 0
        ? ((selected / total) * 100).toFixed(1)
        : "0";

    document.getElementById("totalCount").textContent = total;
    document.getElementById("interviewCount").textContent = interviews;
    document.getElementById("selectedCount").textContent = selected;
    document.getElementById("rejectedCount").textContent = rejected;

    document.getElementById("selectionRate").textContent =
        `${selectionRate}%`;

    document.getElementById("activeCount").textContent =
        Math.max(0, active);
}

/* =========================
   APPLICATION STATUS CHART
========================= */

function renderStatusChart(applications) {
    const donut = document.getElementById("statusDonut");
    const legend = document.getElementById("statusLegend");
    const totalElement = document.getElementById("donutTotal");

    const total = applications.length;

    totalElement.textContent = total;

    if (total === 0) {
        donut.style.background = "#edf0f5";
        legend.innerHTML =
            '<p class="chart-empty">Add applications to see your status distribution.</p>';
        return;
    }

    let currentPercentage = 0;
    const segments = [];

    DASHBOARD_STATUSES.forEach(status => {
        const count = getStatusCount(applications, status.name);

        if (count === 0) return;

        const percentage = (count / total) * 100;
        const endPercentage = currentPercentage + percentage;

        segments.push(
            `${status.color} ${currentPercentage}% ${endPercentage}%`
        );

        currentPercentage = endPercentage;
    });

    donut.style.background =
        `conic-gradient(${segments.join(", ")})`;

    legend.innerHTML = DASHBOARD_STATUSES.map(status => {
        const count = getStatusCount(applications, status.name);

        return `
            <div class="legend-item">
                <div class="legend-name">
                    <span class="legend-dot"
                        style="background:${status.color}"></span>
                    <span>${status.name}</span>
                </div>
                <span class="legend-value">${count}</span>
            </div>
        `;
    }).join("");
}

/* =========================
   MONTHLY APPLICATION CHART
========================= */

function getLastSixMonths() {
    const today = new Date();

    return Array.from({ length: 6 }, (_, index) => {
        const date = new Date(
            today.getFullYear(),
            today.getMonth() - 5 + index,
            1
        );

        return {
            year: date.getFullYear(),
            month: date.getMonth(),
            label: date.toLocaleDateString("en-IN", {
                month: "short"
            }),
            count: 0
        };
    });
}

function renderMonthlyChart(applications) {
    const chart = document.getElementById("monthlyChart");
    const totalElement = document.getElementById("monthlyTotal");

    const months = getLastSixMonths();

    applications.forEach(item => {
        if (!item.application_date) return;

        const date = new Date(item.application_date + "T00:00:00");

        if (Number.isNaN(date.getTime())) return;

        const monthData = months.find(month =>
            month.year === date.getFullYear() &&
            month.month === date.getMonth()
        );

        if (monthData) {
            monthData.count++;
        }
    });

    const monthlyTotal = months.reduce(
        (sum, month) => sum + month.count, 0
    );

    totalElement.textContent = monthlyTotal;

    const maximum = Math.max(
        1,
        ...months.map(month => month.count)
    );

    chart.innerHTML = months.map(month => {
        const height = month.count === 0
            ? 0
            : Math.max(5, (month.count / maximum) * 100);

        return `
            <div class="bar-column"
                 title="${month.label}: ${month.count} applications">

                <span class="bar-value">${month.count}</span>

                <div class="bar-track">
                    <div class="bar-fill"
                         style="height:${height}%"></div>
                </div>

                <span class="bar-month">${month.label}</span>
            </div>
        `;
    }).join("");
}

/* =========================
   RECENT APPLICATIONS
========================= */

function renderRecentApplications(applications, recentBody, recentEmpty) {
    const recent = [...applications]
        .sort((a, b) =>
            String(b.application_date || "").localeCompare(
                String(a.application_date || "")
            )
        )
        .slice(0, 5);

    if (recent.length === 0) {
        recentBody.innerHTML = "";
        recentEmpty.classList.remove("hidden");
        return;
    }

    recentEmpty.classList.add("hidden");

    recentBody.innerHTML = recent.map(item => `
        <tr>
            <td class="company-cell">
                <strong>${escapeHTML(item.company)}</strong>
                <small>${escapeHTML(item.role)}</small>
            </td>

            <td>${formatDate(item.application_date)}</td>

            <td>
                <span class="status ${statusClass(item.status)}">
                    ${escapeHTML(item.status)}
                </span>
            </td>

            <td class="notes-cell">
                ${item.notes
                    ? `<span title="${escapeHTML(item.notes)}">${escapeHTML(item.notes)}</span>`
                    : '<span class="no-notes">No notes added</span>'
                }
            </td>
        </tr>
    `).join("");
}

/* =========================
   UPCOMING DEADLINES
========================= */

function renderUpcomingDeadlines(applications, deadlineList, deadlineEmpty) {
    const today = new Date();

    const todayString =
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    const upcoming = applications
        .filter(item => {
            const status = String(item.status || "").toLowerCase();

            return item.deadline &&
                item.deadline >= todayString &&
                status !== "selected" &&
                status !== "rejected";
        })
        .sort((a, b) => a.deadline.localeCompare(b.deadline))
        .slice(0, 4);

    if (upcoming.length === 0) {
        deadlineList.innerHTML = "";
        deadlineEmpty.classList.remove("hidden");
        return;
    }

    deadlineEmpty.classList.add("hidden");

    deadlineList.innerHTML = upcoming.map(item => {
        const date = new Date(item.deadline + "T00:00:00");

        return `
            <div class="deadline-item">
                <div class="date-chip">
                    <strong>${date.getDate()}</strong>
                    <small>${date.toLocaleDateString("en-IN", {
                        month: "short"
                    })}</small>
                </div>

                <div class="deadline-info">
                    <strong>${escapeHTML(item.company)}</strong>
                    <small>
                        ${escapeHTML(item.role)} · ${formatDate(item.deadline)}
                    </small>
                </div>
            </div>
        `;
    }).join("");
}
