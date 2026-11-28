// DineFlow - Admin Profile Management

const API_URL = "http://localhost:5000/api/admin/profile";
const token = localStorage.getItem("dineflowToken");

const message = document.getElementById("message");

// Check admin login
if (!token) {
  alert("Please login as Admin!");
  window.location.href = "login.html";
}

// Load Admin Profile
async function loadProfile() {
  try {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load profile");
    }

    document.getElementById("adminName").value = data.admin.name;
    document.getElementById("adminEmail").value = data.admin.email;
  } catch (error) {
    message.textContent = error.message;
    message.style.color = "red";
  }
}

// Update Admin Name and Email
document.getElementById("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("adminName").value.trim();
  const email = document.getElementById("adminEmail").value.trim();

  try {
    const response = await fetch(API_URL, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name,
        email,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Profile update failed");
    }

    message.textContent = "Profile updated successfully!";
    message.style.color = "green";
  } catch (error) {
    message.textContent = error.message;
    message.style.color = "red";
  }
});

// Change Admin Password
document
  .getElementById("passwordForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;

    try {
      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password update failed");
      }

      message.textContent = "Password changed successfully!";
      message.style.color = "green";

      document.getElementById("passwordForm").reset();
    } catch (error) {
      message.textContent = error.message;
      message.style.color = "red";
    }
  });

// Load profile when page opens
loadProfile();
