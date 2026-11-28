const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema({
  tableNumber: {
    type: Number,
    required: true,
  },

  reservationDate: {
    type: String,
    required: true,
  },

  reservationTime: {
    type: String,
    required: true,
  },

  guests: {
    type: Number,
    required: true,
  },

  status: {
    type: String,
    default: "Confirmed",
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Prevent double booking of the same table,
// date and time.
reservationSchema.index(
  {
    tableNumber: 1,
    reservationDate: 1,
    reservationTime: 1,
  },
  {
    unique: true,
  },
);

module.exports = mongoose.model("Reservation", reservationSchema);
