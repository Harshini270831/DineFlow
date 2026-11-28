const express = require("express");

const Restaurant = require("../models/Restaurant");
const ActivityLog = require("../models/ActivityLog");
const User = require("../models/User");

const { verifyToken, verifyAdmin } = require("../authMiddleware");

const router = express.Router();

// Helper function to record restaurant settings activities
async function logSettingsActivity(admin, action, description) {
  try {
    await ActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action,
      description,
      category: "Settings",
    });
  } catch (error) {
    console.error("Restaurant settings activity logging failed:", error);
  }
}

// GET RESTAURANT SETTINGS
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    let restaurant = await Restaurant.findOne();

    if (!restaurant) {
      return res.status(404).json({
        message: "Restaurant settings not found. Please add settings.",
      });
    }

    res.json({
      message: "Restaurant settings fetched successfully",
      restaurant,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// CREATE OR UPDATE RESTAURANT SETTINGS
router.put("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { restaurantName, address, phone, email, openingTime, closingTime } =
      req.body;

    if (
      !restaurantName ||
      !address ||
      !phone ||
      !email ||
      !openingTime ||
      !closingTime
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Check whether settings already exist
    const existingRestaurant = await Restaurant.findOne();

    const restaurant = await Restaurant.findOneAndUpdate(
      {},
      {
        restaurantName,
        address,
        phone,
        email,
        openingTime,
        closingTime,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    // Find admin
    const admin = await User.findById(req.user.id);

    if (admin) {
      const action = existingRestaurant
        ? "Restaurant Settings Updated"
        : "Restaurant Settings Created";

      const description = existingRestaurant
        ? "Admin updated restaurant information and business settings"
        : "Admin created restaurant information and business settings";

      await logSettingsActivity(admin, action, description);
    }

    res.json({
      message: "Restaurant settings saved successfully",
      restaurant,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
