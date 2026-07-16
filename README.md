# 💰 Expense Tracker App

![MERN Stack](https://img.shields.io/badge/MERN-Stack-blue?style=for-the-badge&logo=mongodb)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)

*A full-stack application built with the MERN stack to help you track your expenses, manage your budget, and analyze your spending habits.*

</div>

## 📖 1. Project Title & Description
**Expense Tracker** is a robust web application designed to simplify personal finance management. It allows users to seamlessly log their daily expenses, categorize transactions, and view comprehensive financial summaries. With a secure backend and a responsive frontend, it provides a luxurious and intuitive user experience for managing personal wealth.

---

## 🛠️ 2. Tech Stack
This project utilizes the MERN stack with modern tooling for a fast, secure, and beautiful application.

### **Frontend (`/client`)**
- **React (v19)** - UI library for building dynamic interfaces
- **Vite (v8)** - Ultra-fast frontend build tool
- **Tailwind CSS (v4)** - Utility-first CSS framework for rapid UI styling
- **React Router DOM (v7)** - Declarative routing for React
- **Axios** - Promise-based HTTP client
- **Lucide React** - Beautiful and consistent iconography

### **Backend (`/server`)**
- **Node.js & Express.js** - Scalable server environment and RESTful web framework
- **MongoDB & Mongoose** - NoSQL database and Object Data Modeling (ODM)
- **jsonwebtoken (JWT) & bcryptjs** - Secure authentication and password hashing
- **Multer** - Middleware for handling multipart/form-data (file uploads)
- **dotenv & cors** - Environment and cross-origin resource management

---

## ✨ 3. Features
- **Transaction Management**: Easily add, edit, and delete expense and income records.
- **Categorization**: Organize your spending by custom or predefined categories.
- **Secure Authentication**: User registration and login powered by JWT and bcrypt.
- **File Uploads**: Attach receipts or documents to your expenses using Multer.
- **Responsive Design**: A sleek, mobile-friendly interface built with Tailwind CSS.

---

## ⚙️ 4. Prerequisites
Make sure you have the following installed on your local machine:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance running or a MongoDB Atlas URI)
- Git (for cloning the repository)

---

## 🚀 5. Installation & Setup

### **Backend Setup (`server`)**
1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server` directory and add the necessary environment variables (see below).
4. Start the backend server:
   ```bash
   npm run dev
   ```
   *The server will typically start on port 3001.*

### **Frontend Setup (`client`)**
1. Open a new terminal window and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *Navigate to the local URL provided by Vite (e.g., `http://localhost:5173`).*

> **Note:** This project was bootstrapped and configured efficiently using **antigravity**!

---

## 🔐 Environment Variables Needed
To connect the backend to your database and enable authentication, ensure you create a `.env` file in the `/server` folder with the following variables:

```env
PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/expense-tracker
JWT_SECRET=your_jwt_secret_key
```

---

## 💻 6. Usage
1. Ensure your MongoDB instance is running locally or your Atlas cluster is accessible.
2. Start both the backend (`npm run dev` in `/server`) and frontend (`npm run dev` in `/client`).
3. Open your browser and navigate to the Vite local server URL.
4. Register a new user account, log in, and start tracking your expenses!

---

## 📄 7. License
This project is open-source and available under the [MIT License](LICENSE).
