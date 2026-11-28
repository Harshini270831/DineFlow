const API_URL = "http://localhost:5000/api/orders/admin/revenue";

async function loadRevenue() {
  const token = localStorage.getItem("dineflowToken");

  if (!token) {
    alert("Please login as Admin!");
    window.location.href = "login.html";
    return;
  }

  const reportMessage = document.getElementById("reportMessage");

  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load revenue");
    }

    document.getElementById("totalRevenue").textContent =
      "₹" + Number(data.totalRevenue).toLocaleString("en-IN");

    document.getElementById("todayRevenue").textContent =
      "₹" + Number(data.todayRevenue).toLocaleString("en-IN");

    document.getElementById("weeklyRevenue").textContent =
      "₹" + Number(data.weeklyRevenue).toLocaleString("en-IN");

    document.getElementById("monthlyRevenue").textContent =
      "₹" + Number(data.monthlyRevenue).toLocaleString("en-IN");

    reportMessage.textContent = "Revenue reports loaded successfully!";
  } catch (error) {
    console.error("Revenue Error:", error);

    reportMessage.textContent =
      "Unable to load revenue reports: " + error.message;
  }
}

loadRevenue();
