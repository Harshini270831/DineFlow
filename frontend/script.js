const API_URL = "http://localhost:5000/api/foods";

let allFoods = [];
let cart = [];

function addToCart(food) {
  const existingItem = cart.find((item) => item._id === food._id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      ...food,
      quantity: 1,
    });
  }

  displayCart();
}

async function loadFoods() {
  const foodList = document.getElementById("food-list");

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch foods");
    }

    allFoods = await response.json();

    displayFoods(allFoods);
  } catch (error) {
    foodList.innerHTML = "<p>Unable to load foods. Please try again.</p>";
    console.error(error);
  }
}

function displayFoods(foods) {
  const foodList = document.getElementById("food-list");

  foodList.innerHTML = "";

  if (foods.length === 0) {
    foodList.innerHTML = "<p>No food items found.</p>";
    return;
  }

  foods.forEach((food) => {
    const card = document.createElement("div");
    card.className = "food-card";

    card.innerHTML = `
            <h3>${food.name}</h3>
            <p>Category: ${food.category}</p>
            <p>Price: ₹${food.price}</p>
            <p>${food.description}</p>
            <p>${food.available ? "Available" : "Unavailable"}</p>
        `;
    const button = document.createElement("button");

    button.textContent = "Add to Cart";

    button.addEventListener("click", () => {
      addToCart(food);
    });

    card.appendChild(button);
    foodList.appendChild(card);
  });
}

// Search food
document.getElementById("search-input").addEventListener("input", function () {
  const searchText = this.value.toLowerCase();

  const filteredFoods = allFoods.filter(
    (food) =>
      food.name.toLowerCase().includes(searchText) ||
      food.category.toLowerCase().includes(searchText),
  );

  displayFoods(filteredFoods);
});

// Load food when page opens
loadFoods();
// Shopping Cart

function addToCart(food) {
  const existingItem = cart.find((item) => item._id === food._id);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      ...food,
      quantity: 1,
    });
  }

  displayCart();
}

function displayCart() {
  const cartItems = document.getElementById("cart-items");
  const cartTotal = document.getElementById("cart-total");

  cartItems.innerHTML = "";

  let total = 0;

  cart.forEach((item, index) => {
    total += item.price * item.quantity;

    const div = document.createElement("div");

    div.innerHTML = `
            <h3>${item.name}</h3>
            <p>Price: ₹${item.price * item.quantity}</p>
            <p>Quantity: ${item.quantity}</p>

            <button onclick="changeQuantity(${index}, -1)">-</button>
            <button onclick="changeQuantity(${index}, 1)">+</button>
            <button class="remove-btn" onclick="removeFromCart(${index})">
              Remove
            </button>
        `;

    cartItems.appendChild(div);
  });
  cartTotal.textContent = `Total: ₹${total}`;
  const clearButton = document.createElement("button");

  clearButton.textContent = "Clear Cart";

  clearButton.addEventListener("click", clearCart);

  cartItems.appendChild(clearButton);

  const orderButton = document.createElement("button");

  orderButton.textContent = "Place Order";

  orderButton.addEventListener("click", placeOrder);

  cartItems.appendChild(orderButton);

  clearButton.classList.add("clear-btn");
  orderButton.classList.add("order-btn");
}
function clearCart() {
  cart = [];
  displayCart();
}

function changeQuantity(index, amount) {
  cart[index].quantity += amount;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  displayCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  displayCart();
}

async function placeOrder() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  // Get customer details
  const customerName = prompt("Enter your name:");
  if (!customerName || !customerName.trim()) {
    alert("Please enter your name!");
    return;
  }

  const customerEmail = prompt("Enter your email:");
  if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    alert("Please enter a valid email address!");
    return;
  }

  const customerPhone = prompt("Enter your 10-digit phone number:");
  if (!customerPhone || !/^\d{10}$/.test(customerPhone)) {
    alert("Please enter a valid 10-digit phone number!");
    return;
  }

  const tableNumber = prompt("Enter your table number:");
  if (!tableNumber || isNaN(tableNumber) || Number(tableNumber) <= 0) {
    alert("Please enter a valid table number!");
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const confirmOrder = confirm(
    `Name: ${customerName}\nTable Number: ${tableNumber}\nTotal Amount: ₹${total}\nConfirm your order?`,
  );

  if (!confirmOrder) return;

  try {
    const response = await fetch("http://localhost:5000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        customerPhone,
        tableNumber: Number(tableNumber),
        items: cart.map((item) => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        totalAmount: total,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Order failed");
    }

    alert("Your order has been placed successfully!");

    cart = [];
    displayCart();
  } catch (error) {
    console.error("Order Error:", error);
    alert(error.message || "Unable to place order. Please try again.");
  }
}
