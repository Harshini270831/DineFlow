const API_URL = "http://localhost:5000/api/reservations";

const token = localStorage.getItem("dineflowToken");

// Load all reservations
async function loadReservations() {
  const container = document.getElementById("reservations-container");

  container.innerHTML = "<p>Loading reservations...</p>";

  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(
        "Failed to load reservations. Status: " + response.status,
      );
    }

    const reservations = await response.json();

    container.innerHTML = "";

    if (reservations.length === 0) {
      container.innerHTML = "<p>No reservations found!</p>";
      return;
    }

    reservations.forEach((reservation) => {
      const card = document.createElement("div");

      card.className = "reservation-card";

      card.innerHTML = `
        <h3>Reservation #${reservation._id.slice(-6)}</h3>

        <p><strong>Table Number:</strong> ${reservation.tableNumber}</p>

        <p><strong>Date:</strong> ${reservation.reservationDate}</p>

        <p><strong>Time:</strong> ${reservation.reservationTime}</p>

        <p><strong>Guests:</strong> ${reservation.guests}</p>

        <p><strong>Booked On:</strong>
        ${new Date(reservation.createdAt).toLocaleString()}</p>

        <span class="reservation-status">
          ${reservation.status || "Confirmed"}
        </span>

        <button class="cancel-btn"
          onclick="cancelReservation('${reservation._id}')">
          Cancel Reservation
        </button>
      `;

      container.appendChild(card);
    });
  } catch (error) {
    container.innerHTML = `<p class="no-reservations">${error.message}</p>`;
    console.error("Reservation Error:", error);
  }
}

// Cancel reservation
async function cancelReservation(id) {
  const confirmCancel = confirm(
    "Are you sure you want to cancel this reservation?",
  );

  if (!confirmCancel) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Cancellation failed");
    }

    alert("Reservation cancelled successfully!");

    await loadReservations();
  } catch (error) {
    alert("Unable to cancel reservation: " + error.message);
    console.error(error);
  }
}

// Refresh reservations
loadReservations();
