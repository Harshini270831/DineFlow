const express = require("express");
const router = express.Router();

const Reservation = require("../models/Reservation");
const ActivityLog = require("../models/ActivityLog");
const User = require("../models/User");

const { verifyToken, verifyAdmin } = require("../authMiddleware");

// Helper function to record reservation activities
async function logReservationActivity(adminId, adminName, action, description) {
  try {
    await ActivityLog.create({
      adminId: adminId || null,
      adminName,
      action,
      description,
      category: "Reservation",
    });
  } catch (error) {
    console.error("Reservation activity logging failed:", error);
  }
}

// 1. Create a new reservation (Public)
router.post("/", async (req, res) => {
  try {
    const { tableNumber, reservationDate, reservationTime, guests } = req.body;

    if (!tableNumber || !reservationDate || !reservationTime || !guests) {
      return res.status(400).json({
        message: "Please fill all reservation details",
      });
    }

    if (
      !Number.isInteger(Number(tableNumber)) ||
      Number(tableNumber) < 1 ||
      !Number.isInteger(Number(guests)) ||
      Number(guests) < 1 ||
      Number(guests) > 6
    ) {
      return res.status(400).json({
        message: "Invalid table number or guest count",
      });
    }

    const reservation = new Reservation({
      tableNumber: Number(tableNumber),
      reservationDate,
      reservationTime,
      guests: Number(guests),
    });

    await reservation.save();

    // Record customer reservation activity
    await logReservationActivity(
      null,
      "Customer",
      "Reservation Created",
      `A customer reserved Table ${reservation.tableNumber} for ${reservation.reservationDate} at ${reservation.reservationTime}. Guests: ${reservation.guests}`,
    );

    res.status(201).json({
      message: "Table reserved successfully!",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This table is already reserved for this date and time!",
      });
    }

    res.status(500).json({
      message: "Reservation failed",
      error: error.message,
    });
  }
});

// 2. Check table availability (Public)
router.get("/availability", async (req, res) => {
  try {
    const { date, time } = req.query;

    if (!date || !time) {
      return res.status(400).json({
        message: "Please provide date and time",
      });
    }

    const reservations = await Reservation.find({
      reservationDate: date,
      reservationTime: time,
      status: "Confirmed",
    }).select("tableNumber -_id");

    const bookedTables = reservations.map(
      (reservation) => reservation.tableNumber,
    );

    res.json({
      bookedTables,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 3. Get total reservations (Admin only)
router.get("/stats/count", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const totalReservations = await Reservation.countDocuments();

    res.json({
      totalReservations,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 4. Get all reservations (Admin only)
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const reservations = await Reservation.find().sort({
      createdAt: -1,
    });

    res.json(reservations);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 5. Cancel reservation (Admin only)
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndDelete(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        message: "Reservation not found",
      });
    }

    // Find the admin who cancelled the reservation
    const admin = await User.findById(req.user.id);

    // Record cancellation activity
    await logReservationActivity(
      admin ? admin._id : null,
      admin ? admin.name : "Admin",
      "Reservation Cancelled",
      `Admin cancelled reservation for Table ${reservation.tableNumber} on ${reservation.reservationDate} at ${reservation.reservationTime}`,
    );

    res.json({
      message: "Reservation cancelled successfully!",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
