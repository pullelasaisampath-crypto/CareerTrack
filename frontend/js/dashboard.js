
document.addEventListener("DOMContentLoaded", async function () {

    const applications = await loadApplications();

    if (!applications) return;

    updateStatistics(applications);
    renderStatusChart(applications);
    renderMonthlyChart(applications);
    renderInsights(applications);
    renderRecentApplications(applications);
    renderUpcomingDeadlines(applications);
    loadDeadlineNotifications(applications);

    /* LOAD APPLICATIONS */

    async function loadApplications() {
        try {
            const data = await apiRequest("/applications/");

            if (!Array.isArray(data)) {
                throw new Error("Unexpected API response.");
            }

            return data;
        } catch (error) {
            console.error("Dashboard loading error:", error);
            return null;
        }
    }

    /* DASHBOARD STATISTICS */

    function updateStatistics(apps) {
        document.getElementById("totalCount").textContent = apps.length;

        document.getElementById("interviewCount").textContent =
            apps.filter(app => app.status === "Interview").length;

        document.getElementById("selectedCount").textContent =
            apps.filter(app => app.status === "Selected").length;

        document.getElementById("rejectedCount").textContent =
            apps.filter(app => app.status === "Rejected").length;
    }

    /* PIE CHART */

    function renderStatusChart(apps) {
        const donut = document.getElementById("statusDonut");
        const legend = document.getElementById("statusLegend");
        const totalElement = document.getElementById("donutTotal");

        const statuses = [
            { name: "Applied", color: "#5276ed" },
            { name: "Assessment", color: "#9b72df" },
            { name: "Interview", color: "#e6a23c" },
            { name: "Selected", color: "#22a477" },
            { name: "Rejected", color: "#df626b" }
        ];

        const counts = statuses.map(status =>
            apps.filter(app =>
                String(app.status || "").toLowerCase() === status.name.toLowerCase()
            ).length
        );

        const total = apps.length;
        totalElement.textContent = total;

        if (total === 0) {
            donut.style.background = "#edf0f5";
            legend.innerHTML = '<p class="chart-empty">No application data yet.</p>';
            return;
        }

        let currentAngle = 0;

        const segments = statuses.map((status, index) => {
            const percentage = (counts[index] / total) * 100;
            const start = currentAngle;
            currentAngle += percentage;

            return `${status.color} ${start}% ${currentAngle}%`;
        });

        donut.style.background =
            `conic-gradient(${segments.join(", ")})`;

        legend.innerHTML = statuses.map((status, index) => `
            <div class="legend-item">
                <span class="legend-name">
                    <span class="legend-dot"
                          style="background:${status.color}"></span>
                    ${status.name}
                </span>
                <span class="legend-value">${counts[index]}</span>
            </div>
        `).join("");
    }

    /* MONTHLY BAR GRAPH */

    function renderMonthlyChart(apps) {
        const chart = document.getElementById("monthlyChart");
        const totalElement = document.getElementById("monthlyTotal");

        const now = new Date();
        const months = [];

        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

            months.push({
                year: date.getFullYear(),
                month: date.getMonth(),
                label: date.toLocaleDateString("en-IN", {
                    month: "short"
                }),
                count: 0
            });
        }

        apps.forEach(app => {
            if (!app.application_date) return;

            const parts = app.application_date.split("-").map(Number);

            if (parts.length !== 3 || parts.some(Number.isNaN)) return;

            const year = parts[0];
            const month = parts[1] - 1;

            const found = months.find(item =>
                item.year === year && item.month === month
            );

            if (found) found.count++;
        });

        const total = months.reduce((sum, month) => sum + month.count, 0);
        totalElement.textContent = total;

        const maxCount = Math.max(...months.map(month => month.count), 1);

        chart.innerHTML = months.map(month => {
            const height = month.count === 0
                ? 0
                : Math.max((month.count / maxCount) * 100, 4);

            return `
                <div class="bar-column">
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

    /* PERFORMANCE INSIGHTS */

    function renderInsights(apps) {
        const selected = apps.filter(app => app.status === "Selected").length;
        const rejected = apps.filter(app => app.status === "Rejected").length;
        const active = apps.length - selected - rejected;

        const rate = apps.length === 0
            ? 0
            : Math.round((selected / apps.length) * 100);

        document.getElementById("selectionRate").textContent = rate + "%";
        document.getElementById("activeCount").textContent = active;
    }

    /* RECENT APPLICATIONS */

    function renderRecentApplications(apps) {
        const tbody = document.getElementById("recentApplications");
        const empty = document.getElementById("recentEmpty");

        const recent = [...apps]
            .sort((a, b) =>
                new Date(b.application_date) - new Date(a.application_date)
            )
            .slice(0, 5);

        if (recent.length === 0) {
            tbody.innerHTML = "";
            empty.classList.remove("hidden");
            return;
        }

        empty.classList.add("hidden");

        tbody.innerHTML = recent.map(app => `
            <tr>
                <td>
                    <strong>${escapeHTML(app.company)}</strong>
                    <small>${escapeHTML(app.role)}</small>
                </td>
                <td>${formatDate(app.application_date)}</td>
                <td>
                    <span class="status-badge ${statusClass(app.status)}">
                        ${escapeHTML(app.status)}
                    </span>
                </td>
                <td class="notes-cell">
                    ${app.notes
                        ? escapeHTML(app.notes)
                        : '<span class="no-notes">No notes</span>'}
                </td>
            </tr>
        `).join("");
    }

    /* DEADLINE DATE CALCULATION */

    function getDaysRemaining(value) {
        if (!value) return null;

        const parts = value.split("-").map(Number);

        if (parts.length !== 3 || parts.some(Number.isNaN)) return null;

        const deadline = new Date(parts[0], parts[1] - 1, parts[2]);
        const today = new Date();

        deadline.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);

        return Math.round((deadline - today) / 86400000);
    }

    /* UPCOMING DEADLINES */

    function renderUpcomingDeadlines(apps) {
        const list = document.getElementById("deadlineList");
        const empty = document.getElementById("deadlineEmpty");

        const upcoming = apps
            .filter(app =>
                app.deadline &&
                app.status !== "Selected" &&
                app.status !== "Rejected"
            )
            .map(app => ({
                ...app,
                days: getDaysRemaining(app.deadline)
            }))
            .filter(app => app.days !== null && app.days >= 0)
            .sort((a, b) => a.days - b.days)
            .slice(0, 5);

        if (upcoming.length === 0) {
            list.innerHTML = "";
            empty.classList.remove("hidden");
            return;
        }

        empty.classList.add("hidden");

        list.innerHTML = upcoming.map(app => {
            const parts = app.deadline.split("-");
            const day = parts[2];

            const month = new Date(
                Number(parts[0]),
                Number(parts[1]) - 1,
                1
            ).toLocaleDateString("en-IN", { month: "short" });

            return `
                <div class="deadline-item">
                    <div class="date-chip">
                        <strong>${day}</strong>
                        <small>${month}</small>
                    </div>
                    <div class="deadline-info">
                        <strong>${escapeHTML(app.company)}</strong>
                        <small>
                            ${escapeHTML(app.role)} ·
                            ${app.days === 0
                                ? "Due today"
                                : app.days === 1
                                    ? "Due tomorrow"
                                    : `${app.days} days left`}
                        </small>
                    </div>
                </div>
            `;
        }).join("");
    }

    /* NOTIFICATION BELL */

    function loadDeadlineNotifications(apps) {
        const topbar = document.querySelector(".topbar");
        const actions = topbar?.querySelector(".topbar-actions");

        if (!topbar || !actions) return;

        const wrapper = document.createElement("div");
        wrapper.className = "notification-wrapper";

        wrapper.innerHTML = `
            <button class="notification-bell"
                    id="notificationBell"
                    type="button"
                    aria-label="Deadline notifications"
                    aria-expanded="false"
                    aria-controls="notificationPanel">

                <svg viewBox="0 0 24 24"
                     width="20"
                     height="20"
                     fill="none"
                     stroke="currentColor"
                     stroke-width="1.8"
                     stroke-linecap="round"
                     stroke-linejoin="round"
                     aria-hidden="true">
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"></path>
                    <path d="M10 21h4"></path>
                </svg>

                <span class="notification-count"
                      id="notificationCount"
                      style="display:none">0</span>
            </button>

            <div class="notification-panel" id="notificationPanel">
                <div class="notification-heading">
                    <span>Deadline notifications</span>
                    <span class="notification-subheading">
                        Due within 7 days
                    </span>
                </div>
                <div id="notificationList"></div>
            </div>
        `;

        actions.prepend(wrapper);

        const bell = document.getElementById("notificationBell");
        const panel = document.getElementById("notificationPanel");
        const count = document.getElementById("notificationCount");
        const list = document.getElementById("notificationList");

        bell.addEventListener("click", function () {
            const isOpen = panel.classList.toggle("show");
            bell.setAttribute("aria-expanded", String(isOpen));
        });

        document.addEventListener("click", function (event) {
            if (!wrapper.contains(event.target)) {
                panel.classList.remove("show");
                bell.setAttribute("aria-expanded", "false");
            }
        });

        const notifications = apps
            .filter(app =>
                app.deadline &&
                app.status !== "Selected" &&
                app.status !== "Rejected"
            )
            .map(app => ({
                ...app,
                days: getDaysRemaining(app.deadline)
            }))
            .filter(app => app.days !== null && app.days <= 7)
            .sort((a, b) => a.days - b.days);

        count.textContent = notifications.length;
        count.style.display = notifications.length > 0 ? "flex" : "none";

        if (notifications.length === 0) {
            list.innerHTML = `
                <div class="notification-empty">
                    No upcoming deadlines. You're all caught up!
                </div>
            `;
            return;
        }

        list.innerHTML = notifications.map(app => {
            let message;
            let deadlineClass = "";

            if (app.days < 0) {
                message = `Overdue by ${Math.abs(app.days)} day(s)`;
                deadlineClass = "overdue";
            } else if (app.days === 0) {
                message = "Deadline is today!";
            } else if (app.days === 1) {
                message = "Deadline is tomorrow";
            } else {
                message = `Deadline in ${app.days} days`;
            }

            return `
                <a class="notification-item"
                   href="application-details.html?id=${encodeURIComponent(app.id)}">
                    <div class="notification-company">
                        ${escapeHTML(app.company)}
                    </div>
                    <div class="notification-role">
                        ${escapeHTML(app.role)}
                    </div>
                    <div class="notification-deadline ${deadlineClass}">
                        ${message}
                    </div>
                </a>
            `;
        }).join("");
    }

});
