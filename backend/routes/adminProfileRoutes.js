const express = require("express");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const ActivityLog = require("../models/ActivityLog");

const { verifyToken, verifyAdmin } = require("../authMiddleware");

const router = express.Router();

// Helper function to record admin activities
async function logProfileActivity(admin, action, description, category) {
  try {
    await ActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action,
      description,
      category,
    });
  } catch (error) {
    console.error("Profile activity logging failed:", error);
  }
}

// GET ADMIN PROFILE
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const admin = await User.findById(req.user.id).select("-password");

    if (!admin) {
      return res.status(404).json({
        message: "Admin not found",
      });
    }

    res.json({
      message: "Admin profile fetched successfully",
      admin,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// UPDATE ADMIN PROFILE
router.put("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { name, email, currentPassword, newPassword } = req.body;

    const admin = await User.findById(req.user.id);

    if (!admin) {
      return res.status(404).json({
        message: "Admin not found",
      });
    }

    let profileChanged = false;
    let passwordChanged = false;

    // Update name
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Name cannot be empty",
        });
      }

      if (admin.name !== name.trim()) {
        admin.name = name.trim();
        profileChanged = true;
      }
    }

    // Update email
    if (email !== undefined) {
      if (typeof email !== "string") {
        return res.status(400).json({
          message: "Invalid email",
        });
      }

      const normalizedEmail = email.toLowerCase().trim();

      if (!normalizedEmail) {
        return res.status(400).json({
          message: "Email cannot be empty",
        });
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: admin._id },
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Email already registered",
        });
      }

      if (admin.email !== normalizedEmail) {
        admin.email = normalizedEmail;
        profileChanged = true;
      }
    }

    // Change password
    if (newPassword !== undefined) {
      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          message: "Current and new passwords are required",
        });
      }

      const passwordMatch = await bcrypt.compare(
        currentPassword,
        admin.password,
      );

      if (!passwordMatch) {
        return res.status(401).json({
          message: "Current password is incorrect",
        });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({
          message: "New password must be at least 8 characters",
        });
      }

      admin.password = await bcrypt.hash(newPassword, 12);
      passwordChanged = true;
    }

    await admin.save();

    // Record profile update
    if (profileChanged) {
      await logProfileActivity(
        admin,
        "Profile Updated",
        "Admin updated their profile information",
        "Profile",
      );
    }

    // Record password change
    if (passwordChanged) {
      await logProfileActivity(
        admin,
        "Password Changed",
        "Admin successfully changed their account password",
        "Security",
      );
    }

    res.json({
      message: "Admin profile updated successfully",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
