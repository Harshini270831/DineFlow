const API_URL = "http://localhost:5000/api/admin/profile";

const token = localStorage.getItem("dineflowToken");

// Load account security details
async function loadSecurityDetails() {
  try {
    if (!token) {
      document.getElementById("accountStatus").textContent = "Please log in";
      return;
    }

    const response = await fetch(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load security details");
    }

    const admin = data.admin;

    const isLocked =
      admin.accountLockedUntil &&
      new Date(admin.accountLockedUntil) > new Date();

    document.getElementById("accountStatus").textContent = isLocked
      ? "Locked"
      : "Active";

    document.getElementById("failedAttempts").textContent =
      admin.failedLoginAttempts || 0;

    document.getElementById("lockStatus").textContent = isLocked
      ? `Locked until ${new Date(admin.accountLockedUntil).toLocaleString()}`
      : "Not Locked";
  } catch (error) {
    document.getElementById("accountStatus").textContent = "Unable to load";

    console.error(error);
  }
}

// Change admin password
document
  .getElementById("passwordForm")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const currentPassword = document.getElementById("currentPassword").value;

    const newPassword = document.getElementById("newPassword").value;

    const confirmPassword = document.getElementById("confirmPassword").value;

    const message = document.getElementById("message");

    if (newPassword.length < 8) {
      message.textContent = "New password must be at least 8 characters.";
      message.style.color = "red";
      return;
    }

    if (newPassword !== confirmPassword) {
      message.textContent = "New passwords do not match.";
      message.style.color = "red";
      return;
    }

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
        throw new Error(data.message || "Password change failed");
      }

      message.textContent = "Password changed successfully!";
      message.style.color = "green";

      document.getElementById("passwordForm").reset();
    } catch (error) {
      message.textContent = error.message;
      message.style.color = "red";
    }
  });

// Load details when page opens
loadSecurityDetails();
