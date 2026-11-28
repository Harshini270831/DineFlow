const API_URL = "http://localhost:5000/api";

const adminAuthToken = localStorage.getItem("dineflowToken");

// Load dashboard statistics
async function loadDashboardStats() {
  if (!adminAuthToken) {
    alert("Please login as admin first!");
    window.location.href = "login.html";
    return;
  }

  const headers = {
    Authorization: `Bearer ${adminAuthToken}`,
  };

  try {
    // Fetch all four statistics
    const [reservationResponse, orderResponse, foodResponse, customerResponse] =
      await Promise.all([
        fetch(`${API_URL}/reservations/stats/count`, { headers }),

        fetch(`${API_URL}/orders/admin/all`, { headers }),

        fetch(`${API_URL}/foods/stats/count`, { headers }),

        fetch(`${API_URL}/orders/stats/customers`, { headers }),
      ]);

    // Check API responses
    if (!reservationResponse.ok) {
      throw new Error("Unable to fetch reservation statistics");
    }

    if (!orderResponse.ok) {
      throw new Error("Unable to fetch order statistics");
    }

    if (!foodResponse.ok) {
      throw new Error("Unable to fetch food statistics");
    }

    if (!customerResponse.ok) {
      throw new Error("Unable to fetch customer statistics");
    }

    // Convert responses into JSON
    const reservationData = await reservationResponse.json();
    const orders = await orderResponse.json();
    const foodData = await foodResponse.json();
    const customerData = await customerResponse.json();

    // Display statistics
    document.getElementById("totalReservations").textContent =
      reservationData.totalReservations;

    document.getElementById("totalOrders").textContent = orders.length;

    document.getElementById("totalFoods").textContent = foodData.totalFoods;

    document.getElementById("totalCustomers").textContent =
      customerData.totalCustomers;

    console.log("Dashboard statistics loaded successfully!");
  } catch (error) {
    console.error("Dashboard Error:", error);
    alert("Unable to load dashboard data: " + error.message);
  }
}

// Load statistics when dashboard opens
loadDashboardStats();
