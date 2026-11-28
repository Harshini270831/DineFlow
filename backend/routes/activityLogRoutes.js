const express = require("express");
const router = express.Router();

const ActivityLog = require("../models/ActivityLog");
const { verifyToken, verifyAdmin } = require("../authMiddleware");

// ADD NEW ACTIVITY LOG
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { action, description, category } = req.body;

    if (!action || !description || !category) {
      return res.status(400).json({
        message: "All activity fields are required",
      });
    }

    const allowedCategories = [
      "Login",
      "Logout",
      "Food",
      "Order",
      "Reservation",
      "Profile",
      "Security",
      "Settings",
    ];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        message: "Invalid activity category",
      });
    }

    const admin = await require("../models/User").findById(req.user.id);

    if (!admin) {
      return res.status(404).json({
        message: "Admin not found",
      });
    }

    const activity = await ActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action,
      description,
      category,
    });

    res.status(201).json({
      message: "Activity recorded successfully",
      activity,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET ALL ACTIVITY LOGS
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const activities = await ActivityLog.find().sort({ createdAt: -1 });

    res.json({
      message: "Activity logs fetched successfully",
      activities,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// DELETE ALL ACTIVITY LOGS
router.delete("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    await ActivityLog.deleteMany({});

    res.json({
      message: "Activity logs cleared successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
