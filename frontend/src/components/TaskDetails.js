import React, { useState, useEffect } from 'react';
import './TaskDetails.css';

const TaskDetails = ({ 
  task, 
  onClose, 
  onUpdateStatus, 
  onClaimTask, 
  onArchiveTask,
  apiUrl 
}) => {
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, [task.id]);

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const response = await fetch(`${apiUrl}/tasks/${task.id}/history`);
      if (response.ok) {
        const data = await response.json();
        setHistory(data);
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'todo':
        return 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
      case 'in-progress':
        return 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
      case 'done':
        return 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
      default:
        return 'linear-gradient(135deg, #64748b 0%, #475569 100%)';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'todo':
        return 'To Do';
      case 'in-progress':
        return 'In Progress';
      case 'done':
        return 'Done';
      default:
        return status;
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getActionLabel = (action) => {
    switch (action) {
      case 'created':
        return '📝 Task Created';
      case 'claimed':
        return '👤 Task Claimed';
      case 'status_changed':
        return '🔄 Status Changed';
      case 'title_changed':
        return '✏️ Title Changed';
      case 'description_changed':
        return '📄 Description Changed';
      case 'archived':
        return '📦 Task Archived';
      case 'unarchived':
        return '📂 Task Unarchived';
      default:
        return action;
    }
  };

  return (
    <div className="task-details">
      <div className="details-header">
        <h2>Task Details</h2>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>

      <div className="details-content">
        <div className="detail-section">
          <h3>{task.title}</h3>
          <div 
            className="status-badge" 
            style={{ background: getStatusColor(task.status) }}
          >
            {getStatusLabel(task.status)}
          </div>
        </div>

        {task.description && (
          <div className="detail-section">
            <h4>Description</h4>
            <p>{task.description}</p>
          </div>
        )}

        <div className="detail-section">
          <h4>Information</h4>
          <div className="detail-info">
            <div className="info-row">
              <span className="info-label">Assignee:</span>
              <span className="info-value">
                {task.assignee || 'Unassigned'}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Created:</span>
              <span className="info-value">
                {formatDate(task.created_at)}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Updated:</span>
              <span className="info-value">
                {formatDate(task.updated_at)}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Status:</span>
              <span className="info-value">
                {task.archived ? 'Archived' : 'Active'}
              </span>
            </div>
          </div>
        </div>

        {task.archived === 0 && (
          <div className="detail-section">
            <h4>Actions</h4>
            <div className="detail-actions">
              {!task.assignee && (
                <button 
                  className="btn btn-success"
                  onClick={() => onClaimTask(task.id)}
                >
                  Claim Task
                </button>
              )}
              
              {task.status !== 'in-progress' && (
                <button 
                  className="btn btn-warning"
                  onClick={() => onUpdateStatus(task.id, 'in-progress')}
                >
                  Move to In Progress
                </button>
              )}
              
              {task.status !== 'done' && task.status === 'in-progress' && (
                <button 
                  className="btn btn-success"
                  onClick={() => onUpdateStatus(task.id, 'done')}
                >
                  Mark as Done
                </button>
              )}
              
              {task.status !== 'todo' && (
                <button 
                  className="btn btn-secondary"
                  onClick={() => onUpdateStatus(task.id, 'todo')}
                >
                  Move to To Do
                </button>
              )}
              
              <button 
                className="btn btn-danger"
                onClick={() => onArchiveTask(task.id)}
              >
                Archive Task
              </button>
            </div>
          </div>
        )}

        <div className="detail-section">
          <h4>History</h4>
          {loadingHistory ? (
            <div className="loading-history">Loading history...</div>
          ) : history.length === 0 ? (
            <div className="empty-history">No history available</div>
          ) : (
            <div className="history-list">
              {history.map((entry) => (
                <div key={entry.id} className="history-item">
                  <div className="history-action">
                    {getActionLabel(entry.action)}
                  </div>
                  <div className="history-details">
                    {entry.old_value && entry.new_value && (
                      <span>
                        {getStatusLabel(entry.old_value)} → {getStatusLabel(entry.new_value)}
                      </span>
                    )}
                    {entry.user && (
                      <span className="history-user">by {entry.user}</span>
                    )}
                  </div>
                  <div className="history-time">
                    {formatDate(entry.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskDetails;
