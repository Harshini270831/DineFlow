// DineFlow - Admin Food Management

const API_URL = "http://localhost:5000/api/foods";

// Get JWT Token
function getToken() {
  return localStorage.getItem("dineflowToken");
}

// Display messages
function showMessage(message, color) {
  const messageElement = document.getElementById("message");

  messageElement.textContent = message;
  messageElement.style.color = color;
}

// Load all food items from MongoDB
async function loadFoods() {
  const foodList = document.getElementById("food-list");

  try {
    foodList.textContent = "Loading foods...";

    const response = await fetch(API_URL);
    const foods = await response.json();

    if (!response.ok) {
      throw new Error(foods.message || "Failed to load foods");
    }

    foodList.innerHTML = "";

    if (foods.length === 0) {
      foodList.textContent = "No food items available.";
      return;
    }

    foods.forEach((food) => {
      const card = document.createElement("div");
      card.className = "food-card";

      const name = document.createElement("h3");
      name.textContent = food.name;

      const category = document.createElement("p");
      category.textContent = "Category: " + food.category;

      const price = document.createElement("p");
      price.textContent = "Price: ₹" + food.price;

      const description = document.createElement("p");
      description.textContent = food.description;

      // Edit button
      const editButton = document.createElement("button");
      editButton.textContent = "Edit Food";
      editButton.style.marginRight = "10px";

      editButton.addEventListener("click", () => {
        editFood(food);
      });

      // Delete button
      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete Food";
      deleteButton.style.background = "red";

      deleteButton.addEventListener("click", () => {
        deleteFood(food._id);
      });

      card.appendChild(name);
      card.appendChild(category);
      card.appendChild(price);
      card.appendChild(description);
      card.appendChild(editButton);
      card.appendChild(deleteButton);

      foodList.appendChild(card);
    });
  } catch (error) {
    foodList.textContent = "Unable to load food items.";
    console.error("Loading Error:", error);
  }
}

// Add a new food item
async function addFood() {
  const name = document.getElementById("foodName").value.trim();

  const category = document.getElementById("foodCategory").value.trim();

  const priceValue = document.getElementById("foodPrice").value;

  const price = Number(priceValue);

  const description = document.getElementById("foodDescription").value.trim();

  const token = getToken();

  if (
    !name ||
    !category ||
    priceValue === "" ||
    !description ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    showMessage("Please fill all fields with valid details.", "red");
    return;
  }

  if (!token) {
    showMessage("Please login as admin first.", "red");
    return;
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        name,
        category,
        price,
        description,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to add food");
    }

    showMessage("Food added successfully!", "green");

    document.getElementById("foodName").value = "";
    document.getElementById("foodCategory").value = "";
    document.getElementById("foodPrice").value = "";
    document.getElementById("foodDescription").value = "";

    await loadFoods();
  } catch (error) {
    showMessage(error.message, "red");
    console.error("Add Food Error:", error);
  }
}

// Edit existing food item
async function editFood(food) {
  const token = getToken();

  if (!token) {
    alert("Please login as admin first.");
    return;
  }

  const name = prompt("Enter Food Name:", food.name);

  if (name === null) return;

  const category = prompt("Enter Category:", food.category);

  if (category === null) return;

  const priceInput = prompt("Enter Price:", food.price);

  if (priceInput === null) return;

  const description = prompt("Enter Description:", food.description);

  if (description === null) return;

  const price = Number(priceInput);

  if (
    !name.trim() ||
    !category.trim() ||
    !description.trim() ||
    priceInput.trim() === "" ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    alert("Please enter valid food details.");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${food._id}`, {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        name: name.trim(),
        category: category.trim(),
        price,
        description: description.trim(),
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to update food");
    }

    alert("Food updated successfully!");

    await loadFoods();
  } catch (error) {
    alert(error.message);
    console.error("Edit Food Error:", error);
  }
}

// Delete food item
async function deleteFood(foodId) {
  const token = getToken();

  if (!token) {
    alert("Please login as admin first.");
    return;
  }

  const confirmDelete = confirm(
    "Are you sure you want to delete this food item?",
  );

  if (!confirmDelete) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${foodId}`, {
      method: "DELETE",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to delete food");
    }

    alert("Food deleted successfully!");

    await loadFoods();
  } catch (error) {
    alert(error.message);
    console.error("Delete Food Error:", error);
  }
}

// Add Food button event
document.getElementById("addFoodBtn").addEventListener("click", addFood);

// Load foods when page opens
loadFoods();
