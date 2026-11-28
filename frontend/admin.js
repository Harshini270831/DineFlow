// DineFlow - Admin Order Management

const API_URL = "http://localhost:5000/api/orders";

// Get JWT Token
function getToken() {
  return localStorage.getItem("dineflowToken");
}

// Load all orders
async function loadOrders() {
  const ordersContainer = document.getElementById("orders-container");

  if (!ordersContainer) {
    console.error("Orders container not found!");
    return;
  }

  ordersContainer.innerHTML = "Loading orders...";

  const token = getToken();

  if (!token) {
    ordersContainer.innerHTML = "Please login as admin first.";
    return;
  }

  try {
    const response = await fetch(`${API_URL}/admin/all`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const orders = await response.json();

    if (!response.ok) {
      throw new Error(orders.message || "Failed to load orders");
    }

    if (orders.length === 0) {
      ordersContainer.innerHTML = "<p>No orders found.</p>";
      return;
    }

    ordersContainer.innerHTML = "";

    orders.forEach((order) => {
      const card = document.createElement("div");

      card.className = "order-card";

      card.innerHTML = `
        <h3>Order #${order._id.slice(-6)}</h3>

        <p>Customer Name: ${order.customerName || "N/A"}</p>

        <p>Customer Email: ${order.customerEmail || "N/A"}</p>

        <p>Customer Phone: ${order.customerPhone || "N/A"}</p>

        <p>Table Number: ${order.tableNumber}</p>

        <p>Order Date: ${new Date(order.orderDate).toLocaleString()}</p>

        <p>Total: ₹${order.totalAmount}</p>

        <p><strong>Current Status:</strong> ${order.status}</p>

        <select
          id="status-${order._id}"
          style="
            background-color: #fff0ee;
            color: #c0392b;
            border: 2px solid #e74c3c;
            padding: 10px 14px;
            border-radius: 6px;
            cursor: pointer;
            font-weight: bold;
            margin: 10px 5px;
          "
        >
          <option value="Pending">Pending</option>
          <option value="Preparing">Preparing</option>
          <option value="Ready">Ready</option>
          <option value="Completed">Completed</option>
        </select>

        <button
          onclick="updateStatus('${order._id}')"
          style="
            background-color: #e74c3c;
            color: white;
            border: none;
            padding: 11px 18px;
            border-radius: 6px;
            cursor: pointer;
            font-weight: bold;
            margin: 10px 5px;
          "
        >
          Update Status
        </button>
      `;

      ordersContainer.appendChild(card);

      document.getElementById(`status-${order._id}`).value =
        order.status || "Pending";
    });
  } catch (error) {
    ordersContainer.innerHTML = `<p>Error: ${error.message}</p>`;
    console.error(error);
  }
}

// Update order status
async function updateStatus(orderId) {
  const token = getToken();

  if (!token) {
    alert("Please login as admin first.");
    return;
  }

  try {
    const statusSelect = document.getElementById(`status-${orderId}`);

    const status = statusSelect.value;

    const response = await fetch(`${API_URL}/${orderId}/status`, {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        status: status,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Update failed");
    }

    alert("Order status updated successfully!");

    await loadOrders();
  } catch (error) {
    alert(error.message);
    console.error(error);
  }
}

// Load orders when page opens
loadOrders();
