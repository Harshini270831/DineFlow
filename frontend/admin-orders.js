const API_URL = "http://localhost:5000/api/orders/admin/all";
const token = localStorage.getItem("dineflowToken");

async function loadOrders() {
  const container = document.getElementById("orders-container");

  if (!token) {
    alert("Please login as Admin!");
    window.location.href = "login.html";
    return;
  }

  container.innerHTML = "<p>Loading orders...</p>";

  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Unable to load orders. Status: " + response.status);
    }

    const orders = await response.json();

    container.innerHTML = "";

    if (!Array.isArray(orders) || orders.length === 0) {
      container.innerHTML = "<p>No customer orders found!</p>";
      return;
    }

    orders.forEach((order) => {
      const card = document.createElement("div");
      card.className = "order-card";

      const itemsHTML = (order.items || [])
        .map(
          (item) => `
            <p>${item.name} × ${item.quantity} - ₹${item.price * item.quantity}</p>
          `,
        )
        .join("");

      const currentStatus = order.status || "Pending";

      card.innerHTML = `
        <h3>Order #${order._id.slice(-6)}</h3>

        <p><strong>Table:</strong> ${order.tableNumber || "N/A"}</p>

        <p><strong>Date:</strong> ${
          order.orderDate ? new Date(order.orderDate).toLocaleString() : "N/A"
        }</p>

        <p><strong>Items:</strong></p>
        ${itemsHTML}

        <h3>Total: ₹${order.totalAmount}</h3>

        <p><strong>Current Status:</strong> ${currentStatus}</p>

        <div class="status-update">
          <label>Update Status:</label>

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
  "
>
  <option value="Pending" ${currentStatus === "Pending" ? "selected" : ""}>Pending</option>
  <option value="Preparing" ${currentStatus === "Preparing" ? "selected" : ""}>Preparing</option>
  <option value="Ready" ${currentStatus === "Ready" ? "selected" : ""}>Ready</option>
  <option value="Completed" ${currentStatus === "Completed" ? "selected" : ""}>Completed</option>
</select>

          <button
  onclick="updateOrderStatus('${order._id}')"
  style="
    background-color: #e74c3c !important;
    color: white !important;
    border: none !important;
    padding: 12px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: bold;
    margin: 10px 5px;
  "
>
  Update Status
</button>
      `;

      container.appendChild(card);
    });
  } catch (error) {
    container.innerHTML = `<p>${error.message}</p>`;
    console.error("Admin Orders Error:", error);
  }
}

// Update Order Status
async function updateOrderStatus(orderId) {
  const statusSelect = document.getElementById(`status-${orderId}`);
  const newStatus = statusSelect.value;

  try {
    const response = await fetch(
      `http://localhost:5000/api/orders/${orderId}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update order status");
    }

    alert("Order status updated successfully!");

    loadOrders();
  } catch (error) {
    alert(error.message);
    console.error("Status Update Error:", error);
  }
}

loadOrders();
