# 🍽️ DineFlow – Smart Restaurant Management System

DineFlow is a full-stack restaurant management application designed to simplify restaurant operations through a centralized platform.

It provides food management, online ordering, table reservations, customer management, sales analytics and administrative controls.

## ✨ Features

### Customer Features

- Customer registration and login
- Browse and search food items
- Add food items to cart
- Place food orders
- Reserve restaurant tables
- View order information

### Admin Features

- Admin dashboard
- Food management (Add, Update, Delete)
- Order management and status updates
- Reservation management
- Customer management
- Dashboard statistics
- Revenue reports
- Sales analytics
- Admin notifications
- Admin profile management
- Restaurant settings
- Password and security management
- Activity logs with search, filters and CSV export

## 🛠️ Technology Stack

**Frontend**

- HTML5
- CSS3
- JavaScript

**Backend**

- Node.js
- Express.js

**Database**

- MongoDB
- Mongoose

**Authentication**

- JSON Web Tokens (JWT)
- bcrypt

## 📁 Project Structure

```text
DineFlow-project/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── node_modules/
│   ├── .env
│   ├── authMiddleware.js
│   ├── authRoutes.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── HTML files
│   ├── CSS files
│   └── JavaScript files
│
├── .gitignore
├── README.md
├── package.json
└── package-lock.json
```

## ⚙️ Installation and Setup

1. Clone the repository.

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Open the project folder.

3. Install backend dependencies.

```bash
cd backend
npm install
```

4. Create a `.env` file inside the backend folder and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

5. Start the backend server.

```bash
node server.js
```

6. Open the frontend `index.html` using VS Code Live Server.

## 🔐 Security

- Password hashing using bcrypt
- JWT-based authentication
- Protected admin routes
- Environment variables for sensitive credentials

## 🚀 Future Improvements

- Online payment integration
- Email and SMS notifications
- Advanced inventory management
- Cloud deployment

## 👩‍💻 Developer

**Harshini S**

GitHub: [Harshini270831](https://github.com/Harshini270831)

LinkedIn: [Harshini S](https://www.linkedin.com/in/harshini-s-44879832b)

---

_DineFlow – Making Restaurant Management Smarter and Simpler._
