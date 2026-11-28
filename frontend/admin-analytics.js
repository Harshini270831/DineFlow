// DineFlow - Sales Analytics

const API_URL = "http://localhost:5000/api/orders/admin/analytics";

const token = localStorage.getItem("dineflowToken");

async function loadAnalytics() {
  if (!token) {
    alert("Please login as Admin!");
    window.location.href = "login.html";
    return;
  }

  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load analytics");
    }

    // Daily Sales Chart
    createChart("dailyChart", "Daily Sales", data.dailySales, "bar");

    // Weekly Sales Chart
    createChart("weeklyChart", "Weekly Sales", data.weeklySales, "bar");

    // Monthly Sales Chart
    createChart("monthlyChart", "Monthly Sales", data.monthlySales, "line");

    // Top 5 Best-Selling Foods
    displayTopFoods(data.topFoods);
  } catch (error) {
    console.error("Analytics Error:", error);
    document.getElementById("top-foods").textContent =
      "Unable to load analytics: " + error.message;
  }
}

// Create Sales Charts
function createChart(canvasId, title, salesData, chartType) {
  const canvas = document.getElementById(canvasId);

  if (!canvas) return;

  const entries = Object.entries(salesData || {});

  // Sort monthly data chronologically
  if (canvasId === "monthlyChart") {
    entries.sort((a, b) => {
      const [yearA, monthA] = a[0].split("-").map(Number);
      const [yearB, monthB] = b[0].split("-").map(Number);

      return yearA - yearB || monthA - monthB;
    });
  }

  const labels = entries.map(([label]) => label);

  const values = entries.map(([, amount]) => Number(amount));

  if (entries.length === 0) {
    canvas.parentElement.insertAdjacentHTML(
      "beforeend",
      "<p>No completed order sales data available yet.</p>",
    );
    canvas.style.display = "none";
    return;
  }

  new Chart(canvas, {
    type: chartType,

    data: {
      labels: labels,

      datasets: [
        {
          label: title + " (₹)",
          data: values,
          backgroundColor: "#e74c3c",
          borderColor: "#c0392b",
          borderWidth: 2,
          borderRadius: 5,
          tension: 0.3,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          display: true,
        },
      },

      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (value) {
              return "₹" + value;
            },
          },
        },
      },
    },
  });
}

// Display Top 5 Best-Selling Foods
function displayTopFoods(topFoods) {
  const container = document.getElementById("top-foods");

  if (!topFoods || topFoods.length === 0) {
    container.innerHTML = "<p>No food sales data available yet.</p>";
    return;
  }

  container.innerHTML = "";

  topFoods.forEach((food, index) => {
    const item = document.createElement("p");

    item.textContent = `${index + 1}. ${food.name} - ${food.quantity} sold`;

    container.appendChild(item);
  });
}

// Load Analytics
loadAnalytics();
