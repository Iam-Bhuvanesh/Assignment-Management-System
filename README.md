# Teacher & Student Assignment Management System

A robust, full-stack MERN application designed to streamline the project and assignment management process within an educational context. This platform empowers teachers to create, assign, and track student assignments with ease, foster collaboration through task-specific comments, and monitor progress via a centralized dashboard.

## 🚀 Overview

The **Teacher Management System** (also known as *Assignment Manager*) provides a seamless interface for academic project coordination. It features role-based access control, real-time status updates, and a modern, responsive UI.

### 🌟 Key Features

#### 👨‍🏫 For Teachers (Admins)
- **Assignment Creation**: Create comprehensive assignments (projects) with detailed descriptions.
- **Task Delegation**: Break down assignments into specific tasks and assign them to individual students with deadlines.
- **Progress Tracking**: Monitor the real-time status (Pending/Completed) of every task and assignment.
- **Dashboard Analytics**: Gain high-level insights with statistics on pending tasks, completed tasks, and overall assignment completion.
- **Management Tools**: Full CRUD (Create, Read, Update, Delete) capabilities for assignments and tasks.

#### 👤 For Students (Users)
- **Personal Dashboard**: View all assigned tasks in one centralized location.
- **Task Management**: Update task status (e.g., mark as completed) directly from the dashboard.
- **Collaboration**: Add and view comments on specific tasks to facilitate communication with teachers.
- **Historical View**: Access completed tasks and past assignments.

---

## 🛠️ Technology Stack

### Backend
- **Node.js & Express**: Scalable server-side logic and RESTful API development.
- **MongoDB & Mongoose**: Flexible NoSQL database with schema-based modeling.
- **JWT (JSON Web Tokens)**: Secure, stateless authentication and authorization.
- **Bcryptjs**: Robust password hashing for user security.
- **CORS**: Cross-Origin Resource Sharing enabled for seamless frontend integration.

### Frontend
- **React (v19)**: Component-based library for building dynamic user interfaces.
- **Tailwind CSS**: Utility-first CSS framework for modern, responsive styling.
- **Lucide React**: Beautifully crafted icons for enhanced visual storytelling.
- **Responsive Design**: Optimized for both desktop and mobile viewing experiences.

---

## 📂 Project Structure

```text
teacher-management-system/
├── backend/            # Express server, Mongoose schemas, and API routes
│   ├── server.js       # Main entry point and API logic
│   ├── .env            # Environment variables (Mongo URI, JWT Secret)
│   └── package.json    # Backend dependencies
└── frontend/           # React application
    ├── src/
    │   ├── App.js      # Main application logic and components
    │   ├── App.css     # Global styles
    │   └── index.js    # React entry point
    ├── public/         # Static assets
    └── package.json    # Frontend dependencies
```

---

## 🔧 Getting Started

### Prerequisites
- Node.js (v16+ recommended)
- MongoDB (Local or Atlas)

### 1. Backend Setup
```bash
cd backend
npm install
# Create a .env file with the following:
# MONGODB_URI=your_mongodb_connection_string
# JWT_SECRET=your_jwt_secret
# PORT=5000
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm start
```

The application will be available at `http://localhost:3000`.

---

## 🎨 Design Philosophy
The system prioritizes **Rich Aesthetics** and **Visual Excellence**.
- **Modern UI**: Uses vibrant gradients and a clean, card-based layout.
- **Micro-animations**: Subtle transitions for sidebar toggles and hover states.
- **User Experience**: Intuitive navigation with role-specific dashboards.

---

## 🔐 Security
- **JWT Authentication**: All non-auth routes are protected by JWT verification.
- **Role-Based Access Control (RBAC)**: Distinct permissions for Teachers and Students to ensure data integrity.
- **Password Protection**: Industry-standard encryption using bcrypt.

---

*This project is part of a mission to digitize educational workflows and enhance student-teacher collaboration.*
