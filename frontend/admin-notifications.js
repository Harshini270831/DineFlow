// DineFlow - Admin Notifications

const API_URL = "http://localhost:5000/api";

const READ_KEY = "dineflowReadNotifications";

// Get saved read notification IDs
function getReadNotifications() {
  return JSON.parse(localStorage.getItem(READ_KEY) || "[]");
}

// Mark notification as read
function markAsRead(notificationId) {
  const readNotifications = getReadNotifications();

  if (!readNotifications.includes(notificationId)) {
    readNotifications.push(notificationId);
  }

  localStorage.setItem(READ_KEY, JSON.stringify(readNotifications));

  loadNotifications();
}

// Load notifications
async function loadNotifications() {
  const container = document.getElementById("notifications-container");
  const count = document.getElementById("notification-count");

  const token = localStorage.getItem("dineflowToken");

  if (!token) {
    alert("Please login as Admin!");
    window.location.href = "login.html";
    return;
  }

  container.textContent = "Loading notifications...";

  try {
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const [orderResponse, reservationResponse] = await Promise.all([
      fetch(`${API_URL}/orders/admin/all`, { headers }),
      fetch(`${API_URL}/reservations`, { headers }),
    ]);

    const orders = await orderResponse.json();
    const reservations = await reservationResponse.json();

    if (!orderResponse.ok) {
      throw new Error(orders.message || "Unable to load orders");
    }

    if (!reservationResponse.ok) {
      throw new Error(reservations.message || "Unable to load reservations");
    }

    const notifications = [];

    // Order notifications
    orders.forEach((order) => {
      notifications.push({
        id: `order-${order._id}`,
        type: "order",
        title: "🛒 New Customer Order",
        message: `Customer: ${order.customerName || "Unknown"} | Amount: ₹${order.totalAmount}`,
        date: new Date(order.orderDate),
      });
    });

    // Reservation notifications
    reservations.forEach((reservation) => {
      notifications.push({
        id: `reservation-${reservation._id}`,
        type: "reservation",
        title: "📅 Table Reservation",
        message: `Table: ${reservation.tableNumber} | Guests: ${reservation.guests}`,
        date: new Date(reservation.reservationDate),
      });
    });

    // Latest notifications first
    notifications.sort((a, b) => b.date - a.date);

    const readNotifications = getReadNotifications();

    const unreadCount = notifications.filter(
      (notification) => !readNotifications.includes(notification.id),
    ).length;

    count.textContent = `Total Notifications: ${notifications.length} | Unread: ${unreadCount}`;

    container.replaceChildren();

    if (notifications.length === 0) {
      const emptyMessage = document.createElement("div");
      emptyMessage.className = "empty-message";
      emptyMessage.textContent = "No notifications available.";

      container.appendChild(emptyMessage);
      return;
    }

    notifications.forEach((notification) => {
      const isRead = readNotifications.includes(notification.id);

      const card = document.createElement("div");

      card.className = isRead
        ? "notification-card read"
        : "notification-card unread";

      const title = document.createElement("h3");
      title.textContent = notification.title;

      const message = document.createElement("p");
      message.textContent = notification.message;

      const date = document.createElement("p");
      date.className = "date";

      date.textContent = `Date: ${
        isNaN(notification.date.getTime())
          ? "Not available"
          : notification.date.toLocaleString()
      }`;

      const status = document.createElement("p");
      status.className = "notification-status";
      status.textContent = isRead ? "✓ Read" : "● Unread";

      card.append(title, message, date, status);

      if (!isRead) {
        const button = document.createElement("button");

        button.textContent = "✓ Mark as Read";
        button.className = "read-btn";

        button.addEventListener("click", () => {
          markAsRead(notification.id);
        });

        card.appendChild(button);
      }

      container.appendChild(card);
    });
  } catch (error) {
    console.error("Notification Error:", error);

    count.textContent = "Unable to load notifications.";

    container.textContent = `Error: ${error.message}`;
  }
}

// Load notifications when page opens
loadNotifications();
