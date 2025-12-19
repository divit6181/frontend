import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './Login.jsx'
import './App.css'

function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newDueDate, setNewDueDate] = useState('');
  const [newProjectId, setNewProjectId] = useState(1);
  const [filter, setFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [newProjectName, setNewProjectName] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchTasks();
      fetchProjects();
    }
  }, [user]);

  useEffect(() => {
    if (projects.length > 0) {
    
      setNewProjectId(projects[0].id);
    }
  }, [projects]);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const fetchTasks = async () => {
    const response = await fetch('http://localhost:5000/api/tasks');
    const data = await response.json();
    setTasks(data);
  };

  const fetchProjects = async () => {
    const response = await fetch('http://localhost:5000/api/projects');
    const data = await response.json();
    setProjects(data);
  };

  const addTask = async () => {
    if (newTask.trim()) {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newTask, status: 'todo', priority: newPriority, dueDate: newDueDate, projectId: newProjectId })
      });
      const newTaskData = await response.json();
      setTasks([...tasks, newTaskData]);
      setNewTask('');
      setNewPriority('medium');
      setNewDueDate('');
    }
  };

  const changeStatus = async (id, newStatus) => {
    await fetch(`http://localhost:5000/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    setTasks(tasks.map(task => task.id === id ? { ...task, status: newStatus } : task));
  };

  const deleteTask = async (id) => {
    await fetch(`http://localhost:5000/api/tasks/${id}`, {
      method: 'DELETE'
    });
    setTasks(tasks.filter(task => task.id !== id));
  };

  const startEdit = (id, text) => {
    setEditingId(id);
    setEditText(text);
  };

  const saveEdit = async () => {
    await fetch(`http://localhost:5000/api/tasks/${editingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: editText })
    });
    setTasks(tasks.map(task => task.id === editingId ? { ...task, text: editText } : task));
    setEditingId(null);
    setEditText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const addProject = async () => {
    if (newProjectName.trim()) {
      const response = await fetch('http://localhost:5000/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newProjectName })
      });
      const newProject = await response.json();
      setProjects([...projects, newProject]);
      setNewProjectName('');
    }
  };

  const deleteProject = (id) => {
    if (tasks.some(task => task.projectId === id)) {
      alert('Cannot delete project with tasks');
      return;
    }
    setProjects(projects.filter(p => p.id !== id));
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'done') return task.status === 'done';
    if (filter === 'pending') return task.status !== 'done';
    return true;
  }).filter(task => {
    if (statusFilter !== 'all') return task.status === statusFilter;
    return true;
  }).filter(task => {
    if (projectFilter !== 'all') return task.projectId === parseInt(projectFilter);
    return true;
  }).filter(task => task.text.toLowerCase().includes(search.toLowerCase())).sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    const priDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
    if (priDiff !== 0) return priDiff;
    if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return 0;
  });

  const isOverdue = (dueDate) => dueDate && new Date(dueDate) < new Date() && tasks.find(t => t.dueDate === dueDate)?.status !== 'done';

  const getProjectName = (id) => projects.find(p => p.id === id)?.name || 'Unknown';

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} />
      <Route path="/" element={user ? (
        <div className="app">
          <h1>Project Management Tool</h1>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
          <div className="search">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks"
            />
          </div>
          <div className="projects-section">
            <h2>Projects</h2>
            <div className="add-project">
              <input
                type="text"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="New project name"
              />
              <button onClick={addProject}>Add Project</button>
            </div>
            <ul className="project-list">
              {projects.map(project => (
                <li key={project.id} className="project-item">
                  {project.name}
                  {project.id !== 1 && <button onClick={() => deleteProject(project.id)}>Delete</button>}
                </li>
              ))}
            </ul>
          </div>
          <div className="add-task">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add a new task"
            />
            <select value={newPriority} onChange={(e) => setNewPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <select value={newProjectId} onChange={(e) => setNewProjectId(parseInt(e.target.value))}>
              {projects.map(project => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
            <input
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
            />
            <button onClick={addTask}>Add Task</button>
          </div>
          <div className="filters">
            <div>
              <label>Status Filter: </label>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All</option>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label>Project Filter: </label>
              <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
                <option value="all">All Projects</option>
                {projects.map(project => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Quick Filter: </label>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>
          <ul className="task-list">
            {filteredTasks.map(task => (
              <li key={task.id} className={`task-item ${task.priority} ${isOverdue(task.dueDate) ? 'overdue' : ''} status-${task.status}`}>
                {editingId === task.id ? (
                  <div className="edit-mode">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                    />
                    <button onClick={saveEdit}>Save</button>
                    <button onClick={cancelEdit}>Cancel</button>
                  </div>
                ) : (
                  <>
                    <div className="task-content">
                      <span style={{ textDecoration: task.status === 'done' ? 'line-through' : 'none' }}>
                        {task.text} ({task.priority}) - {getProjectName(task.projectId)}
                      </span>
                      <span className="status">Status: {task.status.replace('-', ' ')}</span>
                      {task.dueDate && <span className="due-date">Due: {new Date(task.dueDate).toLocaleDateString()}</span>}
                    </div>
                    <div className="task-buttons">
                      {task.status === 'todo' && <button onClick={() => changeStatus(task.id, 'in-progress')}>Start</button>}
                      {task.status === 'in-progress' && <button onClick={() => changeStatus(task.id, 'done')}>Complete</button>}
                      {task.status === 'done' && <button onClick={() => changeStatus(task.id, 'todo')}>Reopen</button>}
                      <button onClick={() => startEdit(task.id, task.text)}>Edit</button>
                      <button onClick={() => deleteTask(task.id)}>Delete</button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : <Navigate to="/login" />} />
    </Routes>
  );
}

export default App