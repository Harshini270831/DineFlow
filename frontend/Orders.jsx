import React, { useEffect, useState } from "react";
import "./Orders.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/orders/my-orders",
      );

      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }

      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="orders-container">
      <h1>My Orders</h1>
      <p className="orders-subtitle">Track your delicious food orders!</p>

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="no-orders">No orders found. Place your first order!</p>
      ) : (
        orders.map((order) => (
          <div className="order-card" key={order._id}>
            <div className="order-header">
              <h3>Order #{order._id.slice(-6)}</h3>

              <span className={`status ${order.status.toLowerCase()}`}>
                {order.status}
              </span>
            </div>

            <p>Table Number: {order.tableNumber}</p>

            <p>Date: {new Date(order.orderDate).toLocaleString()}</p>

            <div className="order-items">
              {order.items.map((item, index) => (
                <div className="order-item" key={index}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>

                  <span>₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <h3 className="order-total">Total: ₹{order.totalAmount}</h3>
          </div>
        ))
      )}
    </div>
  );
}

export default Orders;
