const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Food = require("./models/Food");
const foodRoutes = require("./routes/foodAPI");
const orderRoutes = require("./routes/orderRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const authRoutes = require("./authRoutes");
const adminProfileRoutes = require("./routes/adminProfileRoutes");
const restaurantSettingsRoutes = require("./routes/restaurantSettingsRoutes");
const activityLogRoutes = require("./routes/activityLogRoutes");

const app = express();

app.use(cors());
app.use(express.json());
// Authentication API
app.use("/api/auth", authRoutes);
app.use("/api/admin/profile", adminProfileRoutes);
app.use("/api/restaurant/settings", restaurantSettingsRoutes);
app.use("/api/activity-logs", activityLogRoutes);

// Order API
app.use("/api/orders", orderRoutes);

// Reservation API
app.use("/api/reservations", reservationRoutes);

// Test reservation API
app.get("/api/test-reservation", (req, res) => {
  res.send("Reservation API is working!");
});

// Food API
app.use("/api/foods", foodRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to DineFlow Backend!");
});
// 404 - Route Not Found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Error:", err);

  // Invalid JSON error
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON format",
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: "Something went wrong. Please try again.",
  });
});

// Connect database and start server
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");

    const count = await Food.countDocuments();

    if (count === 0) {
      await Food.insertMany([
        {
          name: "Masala Dosa",
          category: "South Indian",
          price: 90,
          description: "Crispy dosa with potato masala",
        },
        {
          name: "Idli Sambar",
          category: "South Indian",
          price: 50,
          description: "Soft idlis with hot sambar",
        },
        {
          name: "Paneer Butter Masala",
          category: "North Indian",
          price: 180,
          description: "Paneer cooked in creamy gravy",
        },
        {
          name: "Chicken Biryani",
          category: "Biryani",
          price: 220,
          description: "Traditional chicken biryani",
        },
        {
          name: "Veg Fried Rice",
          category: "Chinese",
          price: 140,
          description: "Vegetable fried rice",
        },
        {
          name: "Fresh Lime Juice",
          category: "Drinks",
          price: 60,
          description: "Refreshing fresh lime juice",
        },
      ]);

      console.log("Sample food items added!");
    }

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.log("Server Error:", error.message);
    process.exit(1);
  }
}

startServer();
