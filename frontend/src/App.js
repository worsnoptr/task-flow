import React, { useState, useEffect } from 'react';
import './App.css';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import TaskDetails from './components/TaskDetails';

const API_URL = process.env.REACT_APP_API_URL || '/api';

function App() {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [currentUser, setCurrentUser] = useState('User');
  const [filter, setFilter] = useState('active');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const includeArchived = filter === 'archived';
      const url = `${API_URL}/tasks?includeArchived=${includeArchived}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data = await response.json();
      
      let filteredTasks = data;
      if (filter === 'active') {
        filteredTasks = data.filter(task => task.archived === 0);
      } else if (filter === 'archived') {
        filteredTasks = data.filter(task => task.archived === 1);
      }
      
      setTasks(filteredTasks);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (taskData) => {
    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      });
      if (!response.ok) throw new Error('Failed to create task');
      await fetchTasks();
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, user: currentUser }),
      });
      if (!response.ok) throw new Error('Failed to update task status');
      await fetchTasks();
      if (selectedTask && selectedTask.id === taskId) {
        const updated = await response.json();
        setSelectedTask(updated);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const claimTask = async (taskId) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}/claim`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignee: currentUser }),
      });
      if (!response.ok) throw new Error('Failed to claim task');
      await fetchTasks();
      if (selectedTask && selectedTask.id === taskId) {
        const updated = await response.json();
        setSelectedTask(updated);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const archiveTask = async (taskId) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}/archive`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: currentUser }),
      });
      if (!response.ok) throw new Error('Failed to archive task');
      await fetchTasks();
      setSelectedTask(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const unarchiveTask = async (taskId) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}/unarchive`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: currentUser }),
      });
      if (!response.ok) throw new Error('Failed to unarchive task');
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>TaskFlow</h1>
        <div className="user-section">
          <span>Current User:</span>
          <input
            type="text"
            value={currentUser}
            onChange={(e) => setCurrentUser(e.target.value)}
            placeholder="Enter your name"
          />
        </div>
      </header>

      <div className="App-content">
        <div className="sidebar">
          <div className="sidebar-actions">
            <button 
              className="btn btn-primary"
              onClick={() => setShowForm(true)}
            >
              + New Task
            </button>
          </div>

          <div className="filter-section">
            <h3>Filter Tasks</h3>
            <div className="filter-buttons">
              <button
                className={filter === 'active' ? 'active' : ''}
                onClick={() => setFilter('active')}
              >
                Active Tasks
              </button>
              <button
                className={filter === 'archived' ? 'active' : ''}
                onClick={() => setFilter('archived')}
              >
                Archived
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
        </div>

        <div className="main-content">
          {loading ? (
            <div className="loading">Loading tasks...</div>
          ) : (
            <TaskList
              tasks={tasks}
              onSelectTask={setSelectedTask}
              onUpdateStatus={updateTaskStatus}
              onClaimTask={claimTask}
              onArchiveTask={archiveTask}
              onUnarchiveTask={unarchiveTask}
              selectedTaskId={selectedTask?.id}
            />
          )}
        </div>

        <div className="details-panel">
          {selectedTask && (
            <TaskDetails
              task={selectedTask}
              onClose={() => setSelectedTask(null)}
              onUpdateStatus={updateTaskStatus}
              onClaimTask={claimTask}
              onArchiveTask={archiveTask}
              apiUrl={API_URL}
            />
          )}
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <TaskForm
              onSubmit={createTask}
              onCancel={() => setShowForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
