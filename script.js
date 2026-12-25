
// Get saved reports from LocalStorage
let reports = JSON.parse(localStorage.getItem("campusReports")) || [];

// Save reports
function saveReports() {
    localStorage.setItem("campusReports", JSON.stringify(reports));
}

// Switch between pages
function showPage(pageName) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageName).classList.add("active");

    displayItems();
    updateDashboard();

    window.scrollTo(0, 0);
}

// Prevent user input from being treated as HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Handle lost and found forms
function handleForm(formId, type) {

    document.getElementById(formId).addEventListener("submit", function(event) {

        event.preventDefault();

        const formData = new FormData(this);

        const report = {
            id: Date.now().toString(),
            type: type,
            item: formData.get("item").trim(),
            category: formData.get("category"),
            description: formData.get("description").trim(),
            location: formData.get("location").trim(),
            date: formData.get("date"),
            person: formData.get("person").trim(),
            contact: formData.get("contact").trim(),
            status: type === "lost" ? "Lost" : "Found"
        };

        reports.unshift(report);

        saveReports();

        alert("Your report has been submitted successfully!");

        this.reset();

        showPage("search");
    });
}

handleForm("lostForm", "lost");
handleForm("foundForm", "found");


// Find possible matches
function findMatches(report) {

    return reports.filter(other => {

        if (other.id === report.id) return false;
        if (other.type === report.type) return false;
        if (other.status === "Returned") return false;

        const sameItem =
            other.item.toLowerCase().trim() ===
            report.item.toLowerCase().trim();

        const sameCategory =
            other.category === report.category;

        const sameLocation =
            other.location.toLowerCase().trim() ===
            report.location.toLowerCase().trim();

        return sameItem && sameCategory && sameLocation;
    });
}


// Create an item card
function createCard(report) {

    const matches = findMatches(report);

    const card = document.createElement("div");
    card.className = "item-card";

    const status = escapeHTML(report.status);

    card.innerHTML = `
        <h3>${escapeHTML(report.item)}</h3>

        <span class="status">${status}</span>

        <p><strong>Type:</strong> ${escapeHTML(report.type)}</p>

        <p><strong>Category:</strong> ${escapeHTML(report.category)}</p>

        <p><strong>Description:</strong> ${escapeHTML(report.description)}</p>

        <p><strong>Location:</strong> ${escapeHTML(report.location)}</p>

        <p><strong>Date:</strong> ${escapeHTML(report.date)}</p>

        <p><strong>Reported by:</strong> ${escapeHTML(report.person)}</p>

        <p><strong>Contact:</strong> ${escapeHTML(report.contact)}</p>

        ${matches.length > 0 ?
            `<p style="color:green;"><strong>
            Possible match found! Verify with the other reporter.
            </strong></p>` : ""}

        ${report.status !== "Returned" ?
            `<button class="return-btn" data-return="${escapeHTML(report.id)}">
            Mark as Returned
            </button>` : ""}
    `;

    return card;
}


// Display reports
function displayItems() {

    const recent = document.getElementById("recentItems");
    const results = document.getElementById("searchResults");
    const all = document.getElementById("allItems");

    if (!recent || !results || !all) return;

    recent.replaceChildren();
    results.replaceChildren();
    all.replaceChildren();

    const query = document.getElementById("searchInput").value.toLowerCase();

    const type = document.getElementById("filterType").value;

    const category = document.getElementById("filterCategory").value;

    // Recent reports
    reports.slice(0, 3).forEach(report => {
        recent.appendChild(createCard(report));
    });

    // Search results
    const filtered = reports.filter(report => {

        const matchesSearch =
            report.item.toLowerCase().includes(query) ||
            report.location.toLowerCase().includes(query) ||
            report.description.toLowerCase().includes(query);

        const matchesType =
            type === "all" || report.type === type;

        const matchesCategory =
            category === "all" || report.category === category;

        return matchesSearch && matchesType && matchesCategory;
    });

    if (filtered.length === 0) {
        results.innerHTML = '<p class="empty">No matching reports found.</p>';
    } else {
        filtered.forEach(report => {
            results.appendChild(createCard(report));
        });
    }

    // All reports
    if (reports.length === 0) {
        all.innerHTML = '<p class="empty">No reports submitted yet.</p>';
    } else {
        reports.forEach(report => {
            all.appendChild(createCard(report));
        });
    }
}


// Update dashboard numbers
function updateDashboard() {

    document.getElementById("totalCount").textContent = reports.length;

    document.getElementById("lostCount").textContent =
        reports.filter(r => r.type === "lost" && r.status !== "Returned").length;

    document.getElementById("foundCount").textContent =
        reports.filter(r => r.type === "found" && r.status !== "Returned").length;

    document.getElementById("returnedCount").textContent =
        reports.filter(r => r.status === "Returned").length;
}


// Mark an item as returned
document.addEventListener("click", function(event) {

    const id = event.target.dataset.return;

    if (!id) return;

    const confirmed = confirm("Have you verified that this item was returned to its owner?");

    if (!confirmed) return;

    const report = reports.find(r => r.id === id);

    if (report) {
        report.status = "Returned";
        saveReports();
        displayItems();
        updateDashboard();
    }
});


// Search and filter events
document.getElementById("searchInput").addEventListener("input", displayItems);

document.getElementById("filterType").addEventListener("change", displayItems);

document.getElementById("filterCategory").addEventListener("change", displayItems);


// Initial display
displayItems();
updateDashboard();

