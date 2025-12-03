import React from 'react';
import './TaskList.css';

const TaskList = ({ 
  tasks, 
  onSelectTask, 
  onUpdateStatus, 
  onClaimTask, 
  onArchiveTask,
  onUnarchiveTask,
  selectedTaskId 
}) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'todo':
        return '#e74c3c';
      case 'in-progress':
        return '#f39c12';
      case 'done':
        return '#27ae60';
      default:
        return '#95a5a6';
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

  const groupedTasks = {
    todo: tasks.filter(t => t.status === 'todo' && !t.archived),
    'in-progress': tasks.filter(t => t.status === 'in-progress' && !t.archived),
    done: tasks.filter(t => t.status === 'done' && !t.archived),
    archived: tasks.filter(t => t.archived === 1)
  };

  const renderTaskColumn = (status, taskList) => {
    if (status === 'archived' && taskList.length === 0) return null;

    return (
      <div key={status} className="task-column">
        <div className="column-header" style={{ backgroundColor: getStatusColor(status) }}>
          <h3>{getStatusLabel(status)}</h3>
          <span className="task-count">{taskList.length}</span>
        </div>
        <div className="task-cards">
          {taskList.length === 0 ? (
            <div className="empty-column">No tasks</div>
          ) : (
            taskList.map(task => (
              <div
                key={task.id}
                className={`task-card ${selectedTaskId === task.id ? 'selected' : ''}`}
                onClick={() => onSelectTask(task)}
              >
                <div className="task-card-header">
                  <h4>{task.title}</h4>
                  {task.archived === 1 && (
                    <span className="archived-badge">Archived</span>
                  )}
                </div>
                {task.description && (
                  <p className="task-description">{task.description}</p>
                )}
                <div className="task-meta">
                  <span className="task-assignee">
                    {task.assignee ? `👤 ${task.assignee}` : '👤 Unassigned'}
                  </span>
                  <span className="task-date">
                    {formatDate(task.created_at)}
                  </span>
                </div>
                {task.archived === 0 && (
                  <div className="task-actions" onClick={(e) => e.stopPropagation()}>
                    {!task.assignee && (
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => onClaimTask(task.id)}
                      >
                        Claim
                      </button>
                    )}
                    {status !== 'in-progress' && (
                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => onUpdateStatus(task.id, 'in-progress')}
                      >
                        Start
                      </button>
                    )}
                    {status !== 'done' && status !== 'todo' && (
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => onUpdateStatus(task.id, 'done')}
                      >
                        Complete
                      </button>
                    )}
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => onArchiveTask(task.id)}
                    >
                      Archive
                    </button>
                  </div>
                )}
                {task.archived === 1 && (
                  <div className="task-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => onUnarchiveTask(task.id)}
                    >
                      Unarchive
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="task-list">
      {tasks.some(t => t.archived === 1) ? (
        renderTaskColumn('archived', groupedTasks.archived)
      ) : (
        <>
          {renderTaskColumn('todo', groupedTasks.todo)}
          {renderTaskColumn('in-progress', groupedTasks['in-progress'])}
          {renderTaskColumn('done', groupedTasks.done)}
        </>
      )}
    </div>
  );
};

export default TaskList;
