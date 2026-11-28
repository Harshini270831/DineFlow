const express = require("express");
const router = express.Router();

const Order = require("../models/Orders");
const ActivityLog = require("../models/ActivityLog");
const User = require("../models/User");

const { verifyToken, verifyAdmin } = require("../authMiddleware");

// Helper function to record order activities
async function logOrderActivity(adminId, adminName, action, description) {
  try {
    await ActivityLog.create({
      adminId: adminId || null,
      adminName,
      action,
      description,
      category: "Order",
    });
  } catch (error) {
    console.error("Order activity logging failed:", error);
  }
}

// 1. Place a new order
router.post("/", async (req, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      tableNumber,
      items,
      totalAmount,
    } = req.body;

    if (
      !customerName ||
      !customerEmail ||
      !customerPhone ||
      !tableNumber ||
      !items ||
      !items.length ||
      totalAmount === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all order details",
      });
    }

    const order = new Order({
      customerName,
      customerEmail,
      customerPhone,
      tableNumber,
      items,
      totalAmount,
    });

    await order.save();

    // Record customer order activity
    await logOrderActivity(
      null,
      `Customer: ${customerName}`,
      "Order Placed",
      `${customerName} placed an order. Order ID: ${order._id}`,
    );

    res.status(201).json({
      message: "Order placed successfully!",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 2. Get total orders (Admin)
router.get("/stats/count", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();

    res.json({ totalOrders });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 3. Get total unique customers
router.get("/stats/customers", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const customers = await Order.distinct("customerEmail", {
      customerEmail: { $exists: true, $ne: "" },
    });

    res.json({
      totalCustomers: customers.length,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 4. Get all customers (Admin)
router.get("/admin/customers", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const customers = await Order.aggregate([
      {
        $match: {
          customerEmail: { $exists: true, $ne: "" },
        },
      },
      {
        $group: {
          _id: { $toLower: "$customerEmail" },
          customerName: { $last: "$customerName" },
          customerEmail: { $last: "$customerEmail" },
          customerPhone: { $last: "$customerPhone" },
          totalOrders: { $sum: 1 },
        },
      },
      {
        $sort: {
          customerName: 1,
        },
      },
    ]);

    res.json(customers);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch customers",
      error: error.message,
    });
  }
});

// 5. Sales and Revenue Reports (Admin)
router.get("/admin/revenue", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const now = new Date();

    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    const weekStart = new Date(today);
    const day = weekStart.getDay();
    weekStart.setDate(weekStart.getDate() - (day === 0 ? 6 : day - 1));

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const completedOrders = await Order.find({
      status: "Completed",
    });

    const totalRevenue = completedOrders.reduce(
      (sum, order) => sum + Number(order.totalAmount || 0),
      0,
    );

    const todayRevenue = completedOrders
      .filter((order) => new Date(order.orderDate) >= today)
      .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

    const weeklyRevenue = completedOrders
      .filter((order) => new Date(order.orderDate) >= weekStart)
      .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

    const monthlyRevenue = completedOrders
      .filter((order) => new Date(order.orderDate) >= monthStart)
      .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

    res.json({
      totalRevenue,
      todayRevenue,
      weeklyRevenue,
      monthlyRevenue,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to calculate revenue",
      error: error.message,
    });
  }
});

// 6. Sales Analytics API (Admin)
router.get("/admin/analytics", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const completedOrders = await Order.find({
      status: "Completed",
    });

    const dailySales = {};
    const weeklySales = {};
    const monthlySales = {};
    const foodSales = {};

    completedOrders.forEach((order) => {
      const date = new Date(order.orderDate);
      const amount = Number(order.totalAmount || 0);

      const dayKey = date.toLocaleDateString("en-IN");
      dailySales[dayKey] = (dailySales[dayKey] || 0) + amount;

      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());

      const weekKey = weekStart.toLocaleDateString("en-IN");
      weeklySales[weekKey] = (weeklySales[weekKey] || 0) + amount;

      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      monthlySales[monthKey] = (monthlySales[monthKey] || 0) + amount;

      (order.items || []).forEach((item) => {
        foodSales[item.name] =
          (foodSales[item.name] || 0) + Number(item.quantity || 0);
      });
    });

    const topFoods = Object.entries(foodSales)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    res.json({
      dailySales,
      weeklySales,
      monthlySales,
      topFoods,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load sales analytics",
      error: error.message,
    });
  }
});

// 7. Get all orders for Admin
router.get("/admin/all", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ orderDate: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
});

// 8. Get order history
router.get("/my-orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ orderDate: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// 9. Update order status (Admin only)
router.put("/:id/status", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["Pending", "Preparing", "Ready", "Completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true },
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    // Find the admin who updated the order
    const admin = await User.findById(req.user.id);

    // Record order status activity
    await logOrderActivity(
      admin ? admin._id : null,
      admin ? admin.name : "Admin",
      "Order Status Updated",
      `Order ${order._id} status changed to ${status}`,
    );

    res.json({
      message: "Order status updated successfully!",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
