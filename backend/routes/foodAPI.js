const express = require("express");
const router = express.Router();

const Food = require("../models/Food");
const ActivityLog = require("../models/ActivityLog");
const User = require("../models/User");

const { verifyToken, verifyAdmin } = require("../authMiddleware");

// Helper function to record admin activity
async function logFoodActivity(req, action, description) {
  try {
    const admin = await User.findById(req.user.id);

    if (!admin) return;

    await ActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action,
      description,
      category: "Food",
    });
  } catch (error) {
    console.error("Food activity logging failed:", error);
  }
}

// 1. Get total food count
router.get("/stats/count", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const totalFoods = await Food.countDocuments();

    res.json({ totalFoods });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 2. Get all food items
router.get("/", async (req, res) => {
  try {
    const foods = await Food.find();
    res.json(foods);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 3. Add a new food item
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { name, category, price, description } = req.body;

    if (
      !name ||
      !category ||
      price === undefined ||
      !description ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({
        message: "Please provide valid food details",
      });
    }

    const newFood = new Food({
      name,
      category,
      price,
      description,
    });

    const savedFood = await newFood.save();

    // Record food addition
    await logFoodActivity(
      req,
      "Food Added",
      `Admin added a new food item: ${savedFood.name}`,
    );

    res.status(201).json(savedFood);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 4. Edit food item
router.put("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { name, category, price, description } = req.body;

    if (
      !name ||
      !category ||
      price === undefined ||
      !description ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({
        message: "Please provide valid food details",
      });
    }

    const updatedFood = await Food.findByIdAndUpdate(
      req.params.id,
      {
        name,
        category,
        price,
        description,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedFood) {
      return res.status(404).json({
        message: "Food item not found",
      });
    }

    // Record food update
    await logFoodActivity(
      req,
      "Food Updated",
      `Admin updated food item: ${updatedFood.name}`,
    );

    res.json({
      message: "Food updated successfully!",
      food: updatedFood,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 5. Delete food item
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const deletedFood = await Food.findByIdAndDelete(req.params.id);

    if (!deletedFood) {
      return res.status(404).json({
        message: "Food item not found",
      });
    }

    // Record food deletion
    await logFoodActivity(
      req,
      "Food Deleted",
      `Admin deleted food item: ${deletedFood.name}`,
    );

    res.json({
      message: "Food deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
