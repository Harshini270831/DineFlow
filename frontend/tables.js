const API_URL = "http://localhost:5000/api/reservations";

const tables = document.querySelectorAll(".table");
const selectedTable = document.getElementById("selectedTable");
const dateInput = document.getElementById("reservationDate");
const timeInput = document.getElementById("reservationTime");
const guestsInput = document.getElementById("guests");
const confirmBtn = document.getElementById("confirmBtn");
const message = document.getElementById("message");

let selectedTableNumber = null;

// Store original table names
tables.forEach((table) => {
  table.dataset.originalText = table.innerText;
});

// Set minimum reservation date to today
const today = new Date();

const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString()
  .split("T")[0];

dateInput.min = localToday;

// Check available tables
async function checkAvailableTables() {
  const date = dateInput.value;
  const time = timeInput.value;

  // Reset table buttons
  tables.forEach((table) => {
    table.disabled = false;
    table.classList.remove("unavailable", "selected");
    table.innerText = table.dataset.originalText;
  });

  selectedTableNumber = null;
  selectedTable.value = "";

  if (!date || !time) return;

  try {
    const response = await fetch(
      `${API_URL}/availability?date=${encodeURIComponent(date)}&time=${encodeURIComponent(time)}`,
    );

    if (!response.ok) {
      throw new Error(
        "Unable to check table availability. Status: " + response.status,
      );
    }

    const data = await response.json();

    if (!Array.isArray(data.bookedTables)) {
      throw new Error("Invalid availability data received");
    }

    // Disable booked tables
    data.bookedTables.forEach((tableNumber) => {
      const bookedTable = document.querySelector(
        `.table[data-table="${tableNumber}"]`,
      );

      if (bookedTable) {
        bookedTable.disabled = true;
        bookedTable.classList.add("unavailable");
        bookedTable.innerText = `Table ${tableNumber}\nBooked`;
      }
    });

    message.textContent = "";
  } catch (error) {
    console.error("Availability error:", error);

    message.textContent = error.message;
    message.style.color = "red";
  }
}

// Check availability when date or time changes
dateInput.addEventListener("change", checkAvailableTables);
timeInput.addEventListener("change", checkAvailableTables);

// Select a table
tables.forEach((table) => {
  table.addEventListener("click", () => {
    if (table.disabled) return;

    tables.forEach((item) => {
      item.classList.remove("selected");
    });

    table.classList.add("selected");

    selectedTableNumber = Number(table.dataset.table);

    selectedTable.value = "Table " + selectedTableNumber;

    message.textContent = "";
  });
});

// Confirm reservation
confirmBtn.addEventListener("click", async () => {
  const date = dateInput.value;
  const time = timeInput.value;
  const guests = Number(guestsInput.value);

  // Validate table selection
  if (!selectedTableNumber) {
    message.textContent = "Please select an available table!";
    message.style.color = "red";
    return;
  }

  // Validate date, time and guests
  if (!date || !time || !guests) {
    message.textContent = "Please fill all reservation details!";
    message.style.color = "red";
    return;
  }

  if (date < localToday) {
    message.textContent = "Please select today or a future date!";
    message.style.color = "red";
    return;
  }

  if (guests < 1 || guests > 6) {
    message.textContent = "Guests must be between 1 and 6!";
    message.style.color = "red";
    return;
  }

  confirmBtn.disabled = true;

  try {
    const response = await fetch(API_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        tableNumber: selectedTableNumber,
        reservationDate: date,
        reservationTime: time,
        guests: guests,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Reservation failed");
    }

    message.textContent = "Reservation confirmed successfully!";
    message.style.color = "green";

    // Reset form
    selectedTableNumber = null;
    selectedTable.value = "";
    guestsInput.value = "";

    tables.forEach((table) => {
      table.classList.remove("selected");
    });

    // Refresh availability
    await checkAvailableTables();
  } catch (error) {
    console.error("Reservation error:", error);

    message.textContent = error.message;
    message.style.color = "red";
  } finally {
    confirmBtn.disabled = false;
  }
});
