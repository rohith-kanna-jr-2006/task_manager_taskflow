import React, { useState } from 'react';
import { formatDate, isOverdue } from '../utils/formatDate.js';

export const TaskCard = ({ task, onEdit, onDelete, onStatusChange, onArchive, onDuplicate }) => {
  const [showMenu, setShowMenu] = useState(false);

  const handleStatusToggle = () => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    onStatusChange(task._id, nextStatus);
  };

  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div className="task-card">
      <div className="task-card-header">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          {/* Custom Checkbox */}
          <input
            type="checkbox"
            checked={task.status === 'Completed'}
            onChange={handleStatusToggle}
            style={{
              width: '18px',
              height: '18px',
              cursor: 'pointer',
              marginTop: '2px',
              accentColor: 'var(--success)',
            }}
            title={task.status === 'Completed' ? 'Mark Pending' : 'Mark Completed'}
          />
          <span
            className="task-card-title"
            style={{
              textDecoration: task.status === 'Completed' ? 'line-through' : 'none',
              color: task.status === 'Completed' ? 'var(--text-muted)' : 'var(--text)',
            }}
          >
            {task.title}
          </span>
        </div>

        {/* Action Dropdown Menu */}
        <div style={{ position: 'relative' }}>
          <button className="task-card-options-btn" onClick={() => setShowMenu(!showMenu)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="1"></circle>
              <circle cx="12" cy="5" r="1"></circle>
              <circle cx="12" cy="19" r="1"></circle>
            </svg>
          </button>

          {showMenu && (
            <>
              {/* Overlay to close menu */}
              <div
                style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 }}
                onClick={() => setShowMenu(false)}
              />
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '28px',
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)',
                  width: '140px',
                  zIndex: 11,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <button
                  style={{ padding: '8px 12px', fontSize: '0.8rem', textAlign: 'left', display: 'flex', gap: '8px', alignItems: 'center' }}
                  onClick={() => {
                    setShowMenu(false);
                    onEdit(task);
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9"></path>
                    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
                  </svg>
                  Edit Task
                </button>
                <button
                  style={{ padding: '8px 12px', fontSize: '0.8rem', textAlign: 'left', display: 'flex', gap: '8px', alignItems: 'center' }}
                  onClick={() => {
                    setShowMenu(false);
                    onDuplicate(task._id);
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  Duplicate
                </button>
                <button
                  style={{ padding: '8px 12px', fontSize: '0.8rem', textAlign: 'left', display: 'flex', gap: '8px', alignItems: 'center' }}
                  onClick={() => {
                    setShowMenu(false);
                    onArchive(task._id);
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="21 8 21 21 3 21 3 8"></polyline>
                    <rect x="1" y="3" width="22" height="5"></rect>
                    <line x1="10" y1="12" x2="14" y2="12"></line>
                  </svg>
                  Archive
                </button>
                <button
                  style={{
                    padding: '8px 12px',
                    fontSize: '0.8rem',
                    textAlign: 'left',
                    color: 'var(--danger)',
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'center',
                    borderTop: '1px solid var(--border)',
                  }}
                  onClick={() => {
                    setShowMenu(false);
                    onDelete(task._id);
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {task.description && <p className="task-card-desc">{task.description}</p>}

      <div className="task-card-badges">
        <span className={`badge badge-priority ${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>
        <span className="badge badge-category">{task.category}</span>
        {task.estimatedHours > 0 && (
          <span
            className="badge"
            style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', textTransform: 'lowercase' }}
          >
            {task.estimatedHours}h est.
          </span>
        )}
      </div>

      <div className="task-card-footer">
        <div className={`task-card-date ${overdue ? 'overdue' : ''}`}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span>{formatDate(task.dueDate)}</span>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
