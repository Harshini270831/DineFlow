const API_URL = "http://localhost:5000/api/orders/admin/customers";

async function loadCustomers() {
  const customerList = document.getElementById("customer-list");

  const token = localStorage.getItem("dineflowToken");

  if (!token) {
    alert("Please login as Admin!");
    window.location.href = "login.html";
    return;
  }

  customerList.innerHTML = "<p>Loading customers...</p>";

  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const customers = await response.json();

    if (!response.ok) {
      throw new Error(customers.message || "Failed to load customers");
    }

    if (customers.length === 0) {
      customerList.innerHTML = "<p>No customers found.</p>";
      return;
    }

    customerList.innerHTML = "";

    customers.forEach((customer) => {
      const card = document.createElement("div");
      card.className = "customer-card";

      card.innerHTML = `
        <h3>👤 ${customer.customerName || "Unknown"}</h3>
        <p>Email: ${customer.customerEmail || "N/A"}</p>
        <p>Phone: ${customer.customerPhone || "N/A"}</p>
        <p>Total Orders: ${customer.totalOrders || 0}</p>
      `;

      customerList.appendChild(card);
    });
  } catch (error) {
    console.error("Customer Error:", error);
    customerList.innerHTML = `<p>Error: ${error.message}</p>`;
  }
}

loadCustomers();
