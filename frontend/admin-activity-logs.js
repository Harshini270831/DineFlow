const API_URL = "http://localhost:5000/api/activity-logs";

const token = localStorage.getItem("dineflowToken");

let allActivities = [];

// LOAD ACTIVITY LOGS
async function loadActivities() {
  const activityList = document.getElementById("activityList");

  if (!token) {
    activityList.textContent = "Please log in as admin.";
    return;
  }

  activityList.textContent = "Loading activities...";

  try {
    const response = await fetch(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load activities");
    }

    allActivities = data.activities || [];

    displayActivities();
  } catch (error) {
    activityList.textContent = error.message;
    console.error(error);
  }
}

// DISPLAY ACTIVITIES
function displayActivities() {
  const activityList = document.getElementById("activityList");

  const searchValue = document
    .getElementById("searchInput")
    .value.toLowerCase();

  const categoryValue = document.getElementById("categoryFilter").value;

  const dateValue = document.getElementById("dateFilter").value;

  // FILTER ACTIVITIES
  const filteredActivities = allActivities.filter((activity) => {
    const matchesSearch =
      activity.adminName.toLowerCase().includes(searchValue) ||
      activity.action.toLowerCase().includes(searchValue) ||
      activity.description.toLowerCase().includes(searchValue);

    const matchesCategory =
      categoryValue === "" || activity.category === categoryValue;

    const activityDate = new Date(activity.createdAt).toLocaleDateString(
      "en-CA",
    );

    const matchesDate = dateValue === "" || activityDate === dateValue;

    return matchesSearch && matchesCategory && matchesDate;
  });

  activityList.replaceChildren();

  // UPDATE COUNT
  document.getElementById("activityCount").textContent =
    `Showing ${filteredActivities.length} of ${allActivities.length} activities`;

  // EMPTY MESSAGE
  if (filteredActivities.length === 0) {
    const emptyMessage = document.createElement("p");

    emptyMessage.className = "empty-message";
    emptyMessage.textContent = "No matching activities found.";

    activityList.appendChild(emptyMessage);
    return;
  }

  // DISPLAY EACH ACTIVITY
  filteredActivities.forEach((activity) => {
    const item = document.createElement("div");

    item.className = "activity-item";

    const category = document.createElement("span");

    category.className = "category";
    category.textContent = activity.category;

    const heading = document.createElement("h3");

    heading.textContent = activity.action;

    const description = document.createElement("p");

    description.textContent = activity.description;

    const admin = document.createElement("p");

    admin.textContent = `Admin: ${activity.adminName}`;

    const date = document.createElement("small");

    date.textContent = new Date(activity.createdAt).toLocaleString();

    item.append(category, heading, description, admin, date);

    activityList.appendChild(item);
  });
}

// SEARCH ACTIVITIES
document.getElementById("searchInput").addEventListener("input", () => {
  displayActivities();
});

// CATEGORY FILTER
document.getElementById("categoryFilter").addEventListener("change", () => {
  displayActivities();
});

// DATE FILTER
document.getElementById("dateFilter").addEventListener("change", () => {
  displayActivities();
});

// RESET FILTERS
function resetFilters() {
  document.getElementById("searchInput").value = "";
  document.getElementById("categoryFilter").value = "";
  document.getElementById("dateFilter").value = "";

  displayActivities();
}

// EXPORT ACTIVITIES TO CSV
function exportCSV() {
  if (allActivities.length === 0) {
    alert("No activities available to export.");
    return;
  }

  const headers = ["Admin Name", "Action", "Description", "Category", "Date"];

  const rows = allActivities.map((activity) => [
    activity.adminName,
    activity.action,
    activity.description,
    activity.category,
    new Date(activity.createdAt).toLocaleString(),
  ]);

  function escapeCSV(value) {
    let text = String(value ?? "");

    // Prevent spreadsheet formula injection
    if (/^[\s]*[=+\-@]/.test(text)) {
      text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;
  }

  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "DineFlow_Activity_Logs.csv";

  link.click();

  URL.revokeObjectURL(url);
}

// CLEAR ALL ACTIVITY LOGS
async function clearActivities() {
  const confirmation = confirm(
    "Are you sure you want to delete ALL activity logs? This action cannot be undone.",
  );

  if (!confirmation) {
    return;
  }

  try {
    const response = await fetch(API_URL, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to clear activity logs");
    }

    alert("All activity logs cleared successfully!");

    allActivities = [];

    displayActivities();
  } catch (error) {
    alert(error.message);
    console.error(error);
  }
}

// LOAD ACTIVITIES WHEN PAGE OPENS
loadActivities();
