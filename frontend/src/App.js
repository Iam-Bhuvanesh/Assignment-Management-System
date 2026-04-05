import React, { useState, useEffect } from 'react';
import { LogOut, Plus, Trash2, CheckCircle, Clock, AlertCircle, Send, Menu, X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api';

export default function TaskManagementApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('login');
  const [token, setToken] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      const user = JSON.parse(localStorage.getItem('user'));
      setCurrentUser(user);
      setUserRole(user.role);
      setIsAuthenticated(true);
      setToken(savedToken);
      setCurrentPage(user.role === 'admin' ? 'admin-dashboard' : 'user-dashboard');
    }
  }, []);

  const handleLogin = (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setToken(token);
    setCurrentUser(user);
    setUserRole(user.role);
    setIsAuthenticated(true);
    setCurrentPage(user.role === 'admin' ? 'admin-dashboard' : 'user-dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setIsAuthenticated(false);
    setCurrentPage('login');
    setCurrentUser(null);
    setUserRole(null);
  };

  if (!isAuthenticated) {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {userRole === 'admin' && (
        <div className={`${sidebarOpen ? 'w-64' : 'w-0'} bg-blue-900 text-white transition-all duration-300 overflow-hidden`}>
          <div className="p-6 border-b border-blue-800">
            <h2 className="text-2xl font-bold">📋 Assign Hub</h2>
          </div>
          <nav className="mt-6">
            <button
              onClick={() => setCurrentPage('admin-dashboard')}
              className={`w-full text-left px-6 py-3 transition ${currentPage === 'admin-dashboard' ? 'bg-blue-700' : 'hover:bg-blue-800'}`}
            >
              📊 Dashboard
            </button>
            <button
              onClick={() => setCurrentPage('admin-projects')}
              className={`w-full text-left px-6 py-3 transition ${currentPage === 'admin-projects' ? 'bg-blue-700' : 'hover:bg-blue-800'}`}
            >
              📁 Manage Assignments
            </button>
          </nav>
        </div>
      )}

      <div className="flex-1 flex flex-col">
        <nav className="bg-white shadow-md p-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            {userRole === 'admin' && (
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="text-gray-600 hover:text-gray-900"
              >
                {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            )}
            <h1 className="text-2xl font-bold text-blue-600">📋 Assignment Manager</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">Welcome, <strong>{currentUser?.username}</strong></span>
            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm font-semibold uppercase">{userRole}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </nav>

        <div className="flex-1 overflow-auto">
          <div className="container mx-auto p-6">
            {userRole === 'admin' ? (
              <AdminDashboard token={token} currentPage={currentPage} setCurrentPage={setCurrentPage} />
            ) : (
              <UserDashboard token={token} currentPage={currentPage} setCurrentPage={setCurrentPage} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthPage({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'user' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/signup';
      const payload = isLogin 
        ? { email: formData.email, password: formData.password } 
        : formData;

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || 'Error occurred');
        return;
      }

      onLogin(data.token, data.user);
    } catch (error) {
      setMessage('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAdmin = () => {
    setFormData({ username: 'admin', email: 'admin@example.com', password: 'admin123', role: 'admin' });
    setIsLogin(true);
  };

  const fillDemoUser = () => {
    setFormData({ username: 'Student', email: 'Student@example.com', password: 'Student123', role: 'user' });
    setIsLogin(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl"></div>
      </div>

      <div className="relative bg-white p-8 rounded-lg shadow-2xl max-w-md w-full">
        <h1 className="text-3xl font-bold text-center mb-2 text-blue-600">📋 Assignment Manager</h1>
        <p className="text-center text-gray-600 mb-6">{isLogin ? 'Login to your account' : 'Create a new account'}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <input
                type="text"
                placeholder="Username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                required
              />
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              >
                <option value="user">👤 Student</option>
                <option value="admin">👨‍💼 teacher</option>
              </select>
            </>
          )}

          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            required
          />

          {message && <p className="text-red-500 text-center text-sm font-semibold">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {loading ? 'Loading...' : isLogin ? 'Login' : 'Sign Up'}
          </button>
        </form>

        {isLogin && (
          <div className="mt-6 pt-6 border-t border-gray-300">
            <p className="text-center text-gray-600 text-sm mb-3 font-semibold">Demo Accounts:</p>
            <div className="space-y-2">
              <button
                onClick={fillDemoAdmin}
                className="w-full bg-blue-100 text-blue-700 py-2 rounded font-semibold hover:bg-blue-200 transition"
              >
                👨‍💼 Demo teacher
              </button>
              <button
                onClick={fillDemoUser}
                className="w-full bg-gray-100 text-gray-700 py-2 rounded font-semibold hover:bg-gray-200 transition"
              >
                👤 Demo Student
              </button>
            </div>
          </div>
        )}

        <p className="text-center mt-6 text-gray-600">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage('');
            }}
            className="text-blue-600 font-semibold hover:underline"
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}

function AdminDashboard({ token, currentPage, setCurrentPage }) {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ pendingTasks: 0, completedTasks: 0, completedProjects: 0 });
  const [newProject, setNewProject] = useState({ title: '', description: '' });
  const [newTask, setNewTask] = useState({ title: '', description: '', assignedTo: '', deadline: '', projectId: '' });
  const [loading, setLoading] = useState(false);
  const [expandedProject, setExpandedProject] = useState(null);

  useEffect(() => {
    if (token) {
      fetchProjects();
      fetchUsers();
    }
  }, [token]);

  const fetchProjects = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setProjects(data.projects || []);
      setStats(data.stats || {});
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const createProject = async (e) => {
    e.preventDefault();
    if (!newProject.title.trim()) {
      alert('Project title is required');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/projects`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newProject),
      });
      if (response.ok) {
        setNewProject({ title: '', description: '' });
        fetchProjects();
      }
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTask.projectId || !newTask.title.trim()) {
      alert('Please select a project and enter task title');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/projects/${newTask.projectId}/tasks`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTask.title,
          description: newTask.description,
          assignedTo: newTask.assignedTo,
          deadline: newTask.deadline,
        }),
      });
      if (response.ok) {
        setNewTask({ title: '', description: '', assignedTo: '', deadline: '', projectId: '' });
        fetchProjects();
      }
    } catch (error) {
      console.error('Error adding task:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateTaskStatus = async (projectId, taskId, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/projects/${projectId}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (response.ok) {
        fetchProjects();
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const deleteTask = async (projectId, taskId) => {
    if (window.confirm('Delete this task?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/projects/${projectId}/tasks/${taskId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          fetchProjects();
        }
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  };

  const deleteProject = async (projectId) => {
    if (window.confirm('Delete this project and all its tasks?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/projects/${projectId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          fetchProjects();
        }
      } catch (error) {
        console.error('Error deleting project:', error);
      }
    }
  };

  if (currentPage === 'admin-dashboard') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-orange-400 to-orange-600 p-6 rounded-lg shadow-lg text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-semibold">Pending Tasks</p>
                <p className="text-4xl font-bold">{stats.pendingTasks || 0}</p>
              </div>
              <Clock size={50} className="opacity-30" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-400 to-green-600 p-6 rounded-lg shadow-lg text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-semibold">Completed Tasks</p>
                <p className="text-4xl font-bold">{stats.completedTasks || 0}</p>
              </div>
              <CheckCircle size={50} className="opacity-30" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-400 to-blue-600 p-6 rounded-lg shadow-lg text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-semibold">Completed Projects</p>
                <p className="text-4xl font-bold">{stats.completedProjects || 0}</p>
              </div>
              <AlertCircle size={50} className="opacity-30" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Plus size={28} /> Create New Assignment
          </h2>
          <form onSubmit={createProject} className="space-y-4">
            <input
              type="text"
              placeholder="Assignment Title"
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <textarea
              placeholder="Assignment Description"
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="3"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-3 rounded font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading ? 'Creating...' : '➕ Create Assignment'}
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-6">📊 All Assignments</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.length === 0 ? (
              <p className="text-gray-500 col-span-2 text-center py-8">No Assignments yet. Create one to get started!</p>
            ) : (
              projects.map(project => (
                <div key={project._id} className="border border-gray-200 p-4 rounded-lg hover:shadow-lg transition bg-gradient-to-br from-gray-50 to-white">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-lg">{project.title}</h3>
                    <button
                      onClick={() => deleteProject(project._id)}
                      className="text-red-500 hover:text-red-700 p-2"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{project.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Tasks: <strong>{project.tasks?.length || 0}</strong></span>
                    <span className={`text-sm font-semibold px-3 py-1 rounded ${project.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {project.status === 'completed' ? '✅ Completed' : '⏳ Active'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Plus size={28} /> Add New Task
        </h2>
        <form onSubmit={addTask} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              value={newTask.projectId}
              onChange={(e) => setNewTask({ ...newTask, projectId: e.target.value })}
              className="p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">📁 Select Assignment</option>
              {projects.map(p => (
                <option key={p._id} value={p._id}>{p.title}</option>
              ))}
            </select>
            <select
              value={newTask.assignedTo}
              onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
              className="p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">👤 Assign To Student</option>
              {users.map(u => (
                <option key={u._id} value={u._id}>{u.username}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            placeholder="Task Title"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <textarea
            placeholder="Task Description"
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="3"
          />
          <input
            type="datetime-local"
            value={newTask.deadline}
            onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white px-6 py-3 rounded font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {loading ? 'Adding...' : '➕ Add Task'}
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-6">📋 All Tasks by Assignment</h2>
        <div className="space-y-4">
          {projects.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No Assignments yet</p>
          ) : (
            projects.map(project => (
              <div key={project._id} className="border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedProject(expandedProject === project._id ? null : project._id)}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 font-semibold hover:from-blue-600 hover:to-blue-700 transition flex justify-between items-center"
                >
                  <span>📁 {project.title}</span>
                  <span className="bg-white text-blue-600 px-3 py-1 rounded-full text-sm font-bold">{project.tasks?.length || 0}</span>
                </button>

                {expandedProject === project._id && (
                  <div className="divide-y">
                    {project.tasks?.length === 0 ? (
                      <p className="p-4 text-gray-500 text-center">No tasks in this project</p>
                    ) : (
                      project.tasks?.map(task => (
                        <div key={task._id} className="p-4 hover:bg-gray-50 border-l-4 border-blue-400">
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex-1">
                              <h4 className="font-semibold text-lg">{task.title}</h4>
                              <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                              <div className="mt-3 space-y-1">
                                <p className="text-xs text-gray-500">👤 Assigned: <strong>{task.assignedToUsername}</strong></p>
                                <p className="text-xs text-gray-500">📅 Deadline: <strong>{new Date(task.deadline).toLocaleDateString()}</strong></p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <select
                                value={task.status}
                                onChange={(e) => updateTaskStatus(project._id, task._id, e.target.value)}
                                className={`p-2 rounded text-sm font-semibold border-0 ${task.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}
                              >
                                <option value="pending">⏳ Pending</option>
                                <option value="completed">✅ Completed</option>
                              </select>
                              <button
                                onClick={() => deleteTask(project._id, task._id)}
                                className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded transition"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function UserDashboard({ token, currentPage, setCurrentPage }) {
  const [pendingTasks, setPendingTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [newComments, setNewComments] = useState({});

  useEffect(() => {
    if (token) {
      if (currentPage === 'user-dashboard') {
        fetchPendingTasks();
      } else if (currentPage === 'user-completed') {
        fetchCompletedTasks();
      } else if (currentPage === 'user-projects') {
        fetchProjects();
      }
    }
  }, [currentPage, token]);

  const fetchPendingTasks = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/user/pending-tasks`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setPendingTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching pending tasks:', error);
    }
  };

  const fetchCompletedTasks = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/user/completed-tasks`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setCompletedTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching completed tasks:', error);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/user/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const updateTaskStatus = async (projectId, taskId, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/user/tasks/${projectId}/${taskId}/status`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (response.ok) {
        if (status === 'completed') {
          setPendingTasks(pendingTasks.filter(t => t._id !== taskId));
          fetchCompletedTasks();
        }
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const addComment = async (projectId, taskId) => {
    const commentText = newComments[taskId];
    if (!commentText?.trim()) return;

    try {
      const response = await fetch(`${API_BASE_URL}/user/tasks/${projectId}/${taskId}/comments`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: commentText }),
      });
      if (response.ok) {
        setNewComments({ ...newComments, [taskId]: '' });
        if (currentPage === 'user-dashboard') {
          fetchPendingTasks();
        } else {
          fetchCompletedTasks();
        }
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4 mb-6 border-b flex-wrap">
        <button
          onClick={() => setCurrentPage('user-dashboard')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${currentPage === 'user-dashboard' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-700 hover:text-blue-600'}`}
        >
          ⏳ Pending Tasks
        </button>
        <button
          onClick={() => setCurrentPage('user-completed')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${currentPage === 'user-completed' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-700 hover:text-blue-600'}`}
        >
          ✅ Completed Tasks
        </button>
        <button
          onClick={() => setCurrentPage('user-projects')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${currentPage === 'user-projects' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-700 hover:text-blue-600'}`}
        >
          📁 My Assignments
        </button>
      </div>

      {currentPage === 'user-dashboard' && (
        <div className="grid gap-6">
          {pendingTasks.length === 0 ? (
            <div className="bg-white p-12 rounded-lg shadow-lg text-center">
              <CheckCircle size={64} className="mx-auto text-green-500 mb-4 opacity-30" />
              <p className="text-gray-600 text-xl font-semibold">🎉 All tasks completed!</p>
              <p className="text-gray-500 mt-2">No pending tasks. Great job!</p>
            </div>
          ) : (
            pendingTasks.map(task => (
              <div key={task._id} className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition border-l-4 border-orange-500">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-bold text-gray-800">{task.title}</h3>
                  <span className="bg-orange-100 text-orange-800 px-4 py-1 rounded-full text-sm font-semibold">⏳ Pending</span>
                </div>

                <p className="text-gray-700 mb-4">{task.description}</p>

                <div className="mb-4 pb-4 border-b border-gray-200">
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <Clock size={16} /> Deadline: <strong>{new Date(task.deadline).toLocaleString()}</strong>
                  </p>
                </div>

                <div className="mb-4 bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold mb-3 text-gray-800">💬 Comments ({task.comments?.length || 0})</h4>
                  <div className="space-y-2 mb-4 max-h-40 overflow-y-auto">
                    {task.comments?.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">No comments yet</p>
                    ) : (
                      task.comments?.map((comment, idx) => (
                        <div key={idx} className="bg-white p-3 rounded border border-gray-200">
                          <div className="flex items-start gap-2">
                            <span className="text-blue-600 font-semibold text-sm">{comment.username}:</span>
                            <span className="text-gray-700 text-sm flex-1">{comment.text}</span>
                          </div>
                          <p className="text-xs text-gray-400 mt-1">{new Date(comment.createdAt).toLocaleString()}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add a comment..."
                      value={newComments[task._id] || ''}
                      onChange={(e) => setNewComments({ ...newComments, [task._id]: e.target.value })}
                      className="flex-1 p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          addComment(task.projectId, task._id);
                        }
                      }}
                    />
                    <button
                      onClick={() => addComment(task.projectId, task._id)}
                      className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => updateTaskStatus(task.projectId, task._id, 'completed')}
                    className="flex-1 bg-green-600 text-white px-6 py-2 rounded font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={20} /> Mark Completed
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {currentPage === 'user-completed' && (
        <div className="grid gap-6">
          {completedTasks.length === 0 ? (
            <div className="bg-white p-12 rounded-lg shadow-lg text-center">
              <AlertCircle size={64} className="mx-auto text-gray-400 mb-4 opacity-30" />
              <p className="text-gray-600 text-xl font-semibold">No completed tasks yet</p>
              <p className="text-gray-500 mt-2">Complete your pending tasks to see them here</p>
            </div>
          ) : (
            completedTasks.map(task => (
              <div key={task._id} className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition border-l-4 border-green-500">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-bold text-gray-600 line-through">{task.title}</h3>
                  <span className="bg-green-100 text-green-800 px-4 py-1 rounded-full text-sm font-semibold">✅ Completed</span>
                </div>

                <p className="text-gray-700 mb-4">{task.description}</p>

                <div className="mb-4 pb-4 border-b border-gray-200">
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600" /> Completed: <strong>{task.completedAt ? new Date(task.completedAt).toLocaleString() : 'N/A'}</strong>
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold mb-3 text-gray-800">💬 Comments ({task.comments?.length || 0})</h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {task.comments?.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">No comments</p>
                    ) : (
                      task.comments?.map((comment, idx) => (
                        <div key={idx} className="bg-white p-3 rounded border border-gray-200">
                          <div className="flex items-start gap-2">
                            <span className="text-blue-600 font-semibold text-sm">{comment.username}:</span>
                            <span className="text-gray-700 text-sm flex-1">{comment.text}</span>
                          </div>
                          <p className="text-xs text-gray-400 mt-1">{new Date(comment.createdAt).toLocaleString()}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {currentPage === 'user-projects' && (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
          {projects.length === 0 ? (
            <div className="bg-white p-12 rounded-lg shadow-lg text-center col-span-2">
              <AlertCircle size={64} className="mx-auto text-gray-400 mb-4 opacity-30" />
              <p className="text-gray-600 text-xl font-semibold">No projects assigned</p>
              <p className="text-gray-500 mt-2">You'll see your projects here once they're assigned</p>
            </div>
          ) : (
            projects.map(project => {
              const taskStats = {
                total: project.tasks?.length || 0,
                pending: project.tasks?.filter(t => t.status === 'pending').length || 0,
                completed: project.tasks?.filter(t => t.status === 'completed').length || 0,
              };
              const progressPercent = taskStats.total === 0 ? 0 : Math.round((taskStats.completed / taskStats.total) * 100);

              return (
                <div key={project._id} className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition overflow-hidden">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold mb-2 text-gray-800">📁 {project.title}</h3>
                    <p className="text-gray-600 text-sm">{project.description}</p>
                  </div>

                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-700">Project Progress</span>
                      <span className="text-lg font-bold text-blue-600">{progressPercent}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-green-500 h-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="bg-blue-50 p-3 rounded text-center border border-blue-200">
                      <p className="text-xs text-gray-600 font-semibold">Total</p>
                      <p className="text-2xl font-bold text-blue-600">{taskStats.total}</p>
                    </div>
                    <div className="bg-orange-50 p-3 rounded text-center border border-orange-200">
                      <p className="text-xs text-gray-600 font-semibold">Pending</p>
                      <p className="text-2xl font-bold text-orange-600">{taskStats.pending}</p>
                    </div>
                    <div className="bg-green-50 p-3 rounded text-center border border-green-200">
                      <p className="text-xs text-gray-600 font-semibold">Done</p>
                      <p className="text-2xl font-bold text-green-600">{taskStats.completed}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-700">
                      Status: <span className={`font-bold ml-2 ${project.status === 'completed' ? 'text-green-600' : 'text-orange-600'}`}>
                        {project.status === 'completed' ? '✅ Completed' : '⏳ Active'}
                      </span>
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}