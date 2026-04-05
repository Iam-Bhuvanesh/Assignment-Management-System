// ============================================
// TASK & PROJECT MANAGEMENT SYSTEM
// Full Stack Application (Node.js + Express + MongoDB + React)
// ============================================

// ============================================
// BACKEND - server.js (Express & MongoDB)
// ============================================

const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/assign-management', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch((err) => {
  console.error('❌ MongoDB Connection Error:', err.message);
  console.error('Make sure MongoDB is running locally or your MONGODB_URI is correct.');
});

// ============================================
// SCHEMAS
// ============================================

// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  createdAt: { type: Date, default: Date.now },
});

// Comment Schema (embedded in tasks)
const commentSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  username: String,
  text: String,
  createdAt: { type: Date, default: Date.now },
});

// Task Schema (embedded in projects)
const taskSchema = new mongoose.Schema({
  _id: mongoose.Schema.Types.ObjectId,
  title: String,
  description: String,
  assignedTo: mongoose.Schema.Types.ObjectId,
  assignedToUsername: String,
  deadline: Date,
  status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
  comments: [commentSchema],
  createdAt: { type: Date, default: Date.now },
  completedAt: Date,
});

// Project Schema
const projectSchema = new mongoose.Schema({
  title: String,
  description: String,
  createdBy: mongoose.Schema.Types.ObjectId,
  tasks: [taskSchema],
  status: { type: String, enum: ['active', 'completed'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);
const Project = mongoose.model('Project', projectSchema);

// ============================================
// AUTHENTICATION ROUTES
// ============================================

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Signup
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields required' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      username,
      email,
      password: hashedPassword,
      role: role || 'user',
    });

    await user.save();
    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, {
      expiresIn: '7d',
    });

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { _id: user._id, username: user.username, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: 'Signup failed', error: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, {
      expiresIn: '7d',
    });

    res.json({
      message: 'Login successful',
      token,
      user: { _id: user._id, username: user.username, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// ============================================
// ADMIN ROUTES
// ============================================

// Create Project
app.post('/api/projects', verifyToken, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { title, description } = req.body;
    const project = new Project({
      title,
      description,
      createdBy: req.userId,
      tasks: [],
    });

    await project.save();
    res.status(201).json({ message: 'Project created', project });
  } catch (error){
    res.status(500).json({ message: 'Failed to create project', error: error.message });
  }
});

// Get all projects (for admin dashboard)
app.get('/api/projects', verifyToken, async (req, res) => {
  try {
    const projects = await Project.find();
    
    // Aggregate stats
    const stats = await Project.aggregate([
      {
        $facet: {
          pendingTasks: [
            { $unwind: '$tasks' },
            { $match: { 'tasks.status': 'pending' } },
            { $count: 'count' }
          ],
          completedTasks: [
            { $unwind: '$tasks' },
            { $match: { 'tasks.status': 'completed' } },
            { $count: 'count' }
          ],
          completedProjects: [
            { $match: { status: 'completed' } },
            { $count: 'count' }
          ],
        },
      },
    ]);

    res.json({
      projects,
      stats: {
        pendingTasks: stats[0].pendingTasks[0]?.count || 0,
        completedTasks: stats[0].completedTasks[0]?.count || 0,
        completedProjects: stats[0].completedProjects[0]?.count || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch projects', error: error.message });
  }
});

// Add Task to Project
app.post('/api/projects/:projectId/tasks', verifyToken, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { title, description, assignedTo, deadline } = req.body;
    const user = await User.findById(assignedTo);

    const task = {
      _id: new mongoose.Types.ObjectId(),
      title,
      description,
      assignedTo,
      assignedToUsername: user?.username,
      deadline: new Date(deadline),
      status: 'pending',
      comments: [],
    };

    await Project.findByIdAndUpdate(
      req.params.projectId,
      { $push: { tasks: task } },
      { new: true }
    );

    res.status(201).json({ message: 'Task added', task });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add task', error: error.message });
  }
});

// Update Task Status (Admin)
app.put('/api/projects/:projectId/tasks/:taskId', verifyToken, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { title, description, status } = req.body;
    const completedAt = status === 'completed' ? new Date() : null;

    const project = await Project.findByIdAndUpdate(
      req.params.projectId,
      {
        $set: {
          'tasks.$[elem].title': title,
          'tasks.$[elem].description': description,
          'tasks.$[elem].status': status,
          'tasks.$[elem].completedAt': completedAt,
        },
      },
      {
        arrayFilters: [{ 'elem._id': req.params.taskId }],
        new: true,
      }
    );

    // Check if all tasks are completed
    if (project.tasks.every(t => t.status === 'completed')) {
      await Project.findByIdAndUpdate(req.params.projectId, { status: 'completed' });
    }

    res.json({ message: 'Task updated', project });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update task', error: error.message });
  }
});

// Delete Task
app.delete('/api/projects/:projectId/tasks/:taskId', verifyToken, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    await Project.findByIdAndUpdate(
      req.params.projectId,
      { $pull: { 'tasks': { _id: req.params.taskId } } },
      { new: true }
    );

    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete task', error: error.message });
  }
});

// Delete Project
app.delete('/api/projects/:projectId', verifyToken, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    await Project.findByIdAndDelete(req.params.projectId);
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete project', error: error.message });
  }
});

// Get all users (for admin to assign tasks)
app.get('/api/users', verifyToken, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const users = await User.find({ role: 'user' }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

// ============================================
// USER ROUTES
// ============================================

// Get user's pending tasks
app.get('/api/user/pending-tasks', verifyToken, async (req, res) => {
  try {
    const projects = await Project.find({
      'tasks.assignedTo': req.userId,
      'tasks.status': 'pending',
    });

    const pendingTasks = [];
    projects.forEach(project => {
      project.tasks.forEach(task => {
        if (task.assignedTo.toString() === req.userId && task.status === 'pending') {
          pendingTasks.push({ ...task.toObject(), projectId: project._id });
        }
      });
    });

    res.json(pendingTasks);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch pending tasks', error: error.message });
  }
});

// Get user's completed tasks
app.get('/api/user/completed-tasks', verifyToken, async (req, res) => {
  try {
    const projects = await Project.find({
      'tasks.assignedTo': req.userId,
      'tasks.status': 'completed',
    });

    const completedTasks = [];
    projects.forEach(project => {
      project.tasks.forEach(task => {
        if (task.assignedTo.toString() === req.userId && task.status === 'completed') {
          completedTasks.push({ ...task.toObject(), projectId: project._id });
        }
      });
    });

    res.json(completedTasks);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch completed tasks', error: error.message });
  }
});

// Update task status (User)
app.put('/api/user/tasks/:projectId/:taskId/status', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    const completedAt = status === 'completed' ? new Date() : null;

    const project = await Project.findByIdAndUpdate(
      req.params.projectId,
      {
        $set: {
          'tasks.$[elem].status': status,
          'tasks.$[elem].completedAt': completedAt,
        },
      },
      {
        arrayFilters: [{ 'elem._id': req.params.taskId, 'elem.assignedTo': req.userId }],
        new: true,
      }
    );

    res.json({ message: 'Task status updated', project });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update task status', error: error.message });
  }
});

// Add comment to task
app.post('/api/user/tasks/:projectId/:taskId/comments', verifyToken, async (req, res) => {
  try {
    const { text } = req.body;
    const user = await User.findById(req.userId);

    const comment = {
      userId: req.userId,
      username: user.username,
      text,
      createdAt: new Date(),
    };

    await Project.findByIdAndUpdate(
      req.params.projectId,
      {
        $push: {
          'tasks.$[elem].comments': comment,
        },
      },
      {
        arrayFilters: [{ 'elem._id': req.params.taskId }],
        new: true,
      }
    );

    res.status(201).json({ message: 'Comment added', comment });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add comment', error: error.message });
  }
});

// Get user's projects
app.get('/api/user/projects', verifyToken, async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { 'tasks.assignedTo': req.userId },
        { createdBy: req.userId },
      ],
    });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch projects', error: error.message });
  }
});

// Get completed projects
app.get('/api/user/completed-projects', verifyToken, async (req, res) => {
  try {
    const projects = await Project.find({
      status: 'completed',
      'tasks.assignedTo': req.userId,
    });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch completed projects', error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// ============================================
// PACKAGE.JSON (Backend Dependencies)
// ============================================
/*
{
  "name": "task-management-backend",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.0.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.0.3"
  },
  "devDependencies": {
    "nodemon": "^2.0.20"
  }
}
*/

// ============================================
// .ENV (Environment Variables)
// ============================================
/*
MONGODB_URI=mongodb://localhost:27017/task-management
JWT_SECRET=your-super-secret-jwt-key-change-this
PORT=5000
*/