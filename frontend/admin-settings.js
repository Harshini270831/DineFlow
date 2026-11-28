// DineFlow - Admin Settings

const API_URL = "http://localhost:5000/api/restaurant/settings";
const token = localStorage.getItem("dineflowToken");

const settingsForm = document.getElementById("settingsForm");
const message = document.getElementById("message");

// Check Admin Login
if (!token) {
  alert("Please login as Admin!");
  window.location.href = "login.html";
}

// Load Restaurant Settings
async function loadSettings() {
  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    // No settings have been saved yet
    if (response.status === 404) {
      return;
    }

    if (!response.ok) {
      throw new Error(data.message || "Unable to load settings");
    }

    const restaurant = data.restaurant;

    document.getElementById("restaurantName").value = restaurant.restaurantName;

    document.getElementById("address").value = restaurant.address;

    document.getElementById("phone").value = restaurant.phone;

    document.getElementById("email").value = restaurant.email;

    document.getElementById("openingTime").value = restaurant.openingTime;

    document.getElementById("closingTime").value = restaurant.closingTime;
  } catch (error) {
    message.textContent = error.message;
    message.style.color = "red";
  }
}

// Save or Update Restaurant Settings
settingsForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const restaurantData = {
    restaurantName: document.getElementById("restaurantName").value.trim(),
    address: document.getElementById("address").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    email: document.getElementById("email").value.trim(),
    openingTime: document.getElementById("openingTime").value,
    closingTime: document.getElementById("closingTime").value,
  };

  try {
    const response = await fetch(API_URL, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(restaurantData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to save settings");
    }

    message.textContent = "Restaurant settings saved successfully!";
    message.style.color = "green";
  } catch (error) {
    message.textContent = error.message;
    message.style.color = "red";
  }
});

// Load settings when page opens
loadSettings();
