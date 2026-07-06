import React, { useEffect, useState, useCallback } from 'react';
import api from '../services/api.js';
import { useSocket } from '../context/SocketContext.js';
import { useToast } from '../context/ToastContext.js';
import TaskCard from '../components/TaskCard.js';
import TaskModal from '../components/TaskModal.js';
import ConfirmDialog from '../components/ConfirmDialog.js';
import { formatDate } from '../utils/formatDate.js';

export const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters & State
  const [layout, setLayout] = useState(() => localStorage.getItem('task_layout') || 'board');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');
  const [archived, setArchived] = useState('false');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  // Modals state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [taskIdToDelete, setTaskIdToDelete] = useState(null);

  const socket = useSocket();
  const { showToast } = useToast();

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        search,
        category,
        priority,
        status,
        archived,
        sortBy,
        page,
        limit: layout === 'board' ? 50 : 10, // Fetch more for board view to represent columns fully
      });

      const res = await api.get(`/tasks?${params.toString()}`);
      setTasks(res.data.tasks);
      setPagination(res.data.pagination);
    } catch (error) {
      console.error('[Tasks] Error fetching list:', error.message);
      showToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, category, priority, status, archived, sortBy, page, layout, showToast]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Sync Layout selection
  useEffect(() => {
    localStorage.setItem('task_layout', layout);
  }, [layout]);

  // Listen to Socket.io events for live synchronization
  useEffect(() => {
    if (socket) {
      const handleTaskCreated = (newTask) => {
        setTasks((prev) => {
          // Verify if new task matches current filters
          const matchesSearch = !search || newTask.title.toLowerCase().includes(search.toLowerCase());
          const matchesCategory = !category || newTask.category === category;
          const matchesPriority = !priority || newTask.priority === priority;
          const matchesStatus = !status || newTask.status === status;
          const matchesArchived = archived === 'true' ? newTask.archived : !newTask.archived;

          if (matchesSearch && matchesCategory && matchesPriority && matchesStatus && matchesArchived) {
            return [newTask, ...prev];
          }
          return prev;
        });
      };

      const handleTaskUpdated = (updatedTask) => {
        setTasks((prev) =>
          prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
        );
      };

      const handleTaskDeleted = ({ id }) => {
        setTasks((prev) => prev.filter((t) => t._id !== id));
      };

      socket.on('task_created', handleTaskCreated);
      socket.on('task_updated', handleTaskUpdated);
      socket.on('task_deleted', handleTaskDeleted);

      return () => {
        socket.off('task_created', handleTaskCreated);
        socket.off('task_updated', handleTaskUpdated);
        socket.off('task_deleted', handleTaskDeleted);
      };
    }
  }, [socket, search, category, priority, status, archived]);

  // CRUD handlers
  const handleOpenCreateModal = () => {
    setSelectedTask(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setSelectedTask(task);
    setModalOpen(true);
  };

  const handleModalSubmit = async (payload) => {
    try {
      if (selectedTask) {
        // Edit Mode
        const res = await api.put(`/tasks/${selectedTask._id}`, payload);
        showToast('Task updated successfully', 'success');
      } else {
        // Create Mode
        const res = await api.post('/tasks', payload);
        showToast('Task created successfully', 'success');
      }
      setModalOpen(false);
      fetchTasks();
    } catch (error) {
      showToast(error.message || 'Operation failed', 'error');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/tasks/${id}/status`, { status: newStatus });
      showToast(`Task marked as ${newStatus}`, 'success');
      fetchTasks();
    } catch (error) {
      showToast(error.message || 'Failed to change status', 'error');
    }
  };

  const handleArchiveTask = async (id) => {
    try {
      await api.patch(`/tasks/${id}/archive`);
      showToast('Task archived successfully', 'success');
      fetchTasks();
    } catch (error) {
      showToast(error.message || 'Failed to archive task', 'error');
    }
  };

  const handleRestoreTask = async (id) => {
    try {
      await api.patch(`/tasks/${id}/restore`);
      showToast('Task restored successfully', 'success');
      fetchTasks();
    } catch (error) {
      showToast(error.message || 'Failed to restore task', 'error');
    }
  };

  const handleDuplicateTask = async (id) => {
    try {
      await api.post(`/tasks/${id}/duplicate`);
      showToast('Task duplicated successfully', 'success');
      fetchTasks();
    } catch (error) {
      showToast(error.message || 'Failed to duplicate task', 'error');
    }
  };

  const handleOpenDeleteConfirm = (id) => {
    setTaskIdToDelete(id);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await api.delete(`/tasks/${taskIdToDelete}`);
      showToast('Task deleted successfully', 'success');
      setConfirmOpen(false);
      fetchTasks();
    } catch (error) {
      showToast(error.message || 'Failed to delete task', 'error');
    }
  };

  // Group columns for Kanban board
  const getTasksByStatus = (statusName) => {
    return tasks.filter((t) => t.status === statusName);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Header toolbar */}
      <div className="flex-between">
        <h1 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.75rem' }}>Workspace Tasks</h1>
        <button className="btn btn-primary" onClick={handleOpenCreateModal}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Add Task
        </button>
      </div>

      {/* Filters card */}
      <div className="toolbar-container">
        <div className="search-filter-row">
          
          {/* Search bar */}
          <div className="search-input-wrapper">
            <div className="search-input-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search by title, description, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control search-input-field"
            />
          </div>

          {/* Layout togglers */}
          <div className="layout-toggle-wrapper">
            <button
              className={`layout-toggle-btn ${layout === 'board' ? 'active' : ''}`}
              onClick={() => setLayout('board')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="9"></rect>
                <rect x="14" y="3" width="7" height="5"></rect>
                <rect x="14" y="12" width="7" height="9"></rect>
                <rect x="3" y="16" width="7" height="5"></rect>
              </svg>
              Board
            </button>
            <button
              className={`layout-toggle-btn ${layout === 'list' ? 'active' : ''}`}
              onClick={() => setLayout('list')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="9" y1="6" x2="20" y2="6"></line>
                <line x1="9" y1="12" x2="20" y2="12"></line>
                <line x1="9" y1="18" x2="20" y2="18"></line>
                <line x1="4" y1="6" x2="4.01" y2="6"></line>
                <line x1="4" y1="12" x2="4.01" y2="12"></line>
                <line x1="4" y1="18" x2="4.01" y2="18"></line>
              </svg>
              List
            </button>
          </div>
        </div>

        {/* Extended filters */}
        <div className="filters-row">
          {/* Category */}
          <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Study">Study</option>
            <option value="Shopping">Shopping</option>
            <option value="Fitness">Fitness</option>
            <option value="Finance">Finance</option>
            <option value="Travel">Travel</option>
            <option value="Others">Others</option>
          </select>

          {/* Priority */}
          <select className="filter-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </select>

          {/* Status */}
          {layout !== 'board' && (
            <select className="filter-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          )}

          {/* Archive toggle */}
          <select className="filter-select" value={archived} onChange={(e) => setArchived(e.target.value)}>
            <option value="false">Active Tasks</option>
            <option value="true">Archived Tasks</option>
          </select>

          {/* Sort By */}
          <select className="filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="dueDate">Due Date</option>
            <option value="alphabetical">Alphabetical</option>
            <option value="recentlyUpdated">Recently Updated</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton" style={{ height: '350px', borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="9" y1="6" x2="20" y2="6"></line>
              <line x1="9" y1="12" x2="20" y2="12"></line>
              <line x1="9" y1="18" x2="20" y2="18"></line>
              <line x1="4" y1="6" x2="4.01" y2="6"></line>
              <line x1="4" y1="12" x2="4.01" y2="12"></line>
              <line x1="4" y1="18" x2="4.01" y2="18"></line>
            </svg>
          </div>
          <h3>No tasks found</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '8px 0 20px 0' }}>
            Try adjusting your search criteria or add a new task to get started.
          </p>
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            Add Task
          </button>
        </div>
      ) : layout === 'board' ? (
        /* Kanban Board View */
        <div className="kanban-board">
          {['Pending', 'In Progress', 'Completed', 'Cancelled'].map((statusName) => {
            const columnTasks = getTasksByStatus(statusName);
            return (
              <div key={statusName} className="kanban-column">
                <div className="kanban-column-header">
                  <span className="column-title">
                    <span
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor:
                          statusName === 'Completed'
                            ? 'var(--success)'
                            : statusName === 'In Progress'
                            ? 'var(--primary)'
                            : statusName === 'Cancelled'
                            ? 'var(--secondary)'
                            : 'var(--warning)',
                      }}
                    />
                    {statusName}
                  </span>
                  <span className="column-count">{columnTasks.length}</span>
                </div>
                <div className="kanban-column-body">
                  {columnTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onEdit={handleOpenEditModal}
                      onDelete={handleOpenDeleteConfirm}
                      onStatusChange={handleStatusChange}
                      onArchive={archived === 'true' ? handleRestoreTask : handleArchiveTask}
                      onDuplicate={handleDuplicateTask}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="list-layout-wrapper">
          <table className="list-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }} />
                <th>Task Title</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due Date</th>
                <th style={{ width: '100px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={task.status === 'Completed'}
                      onChange={() => handleStatusChange(task._id, task.status === 'Completed' ? 'Pending' : 'Completed')}
                      style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--success)' }}
                    />
                  </td>
                  <td>
                    <span
                      style={{
                        fontWeight: 600,
                        textDecoration: task.status === 'Completed' ? 'line-through' : 'none',
                        color: task.status === 'Completed' ? 'var(--text-muted)' : 'var(--text)',
                      }}
                    >
                      {task.title}
                    </span>
                    {task.description && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                        {task.description}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="badge" style={{ backgroundColor: 'var(--border)', color: 'var(--text)' }}>
                      {task.category}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-priority ${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        backgroundColor:
                          task.status === 'Completed'
                            ? 'var(--success-light)'
                            : task.status === 'In Progress'
                            ? 'var(--primary-light)'
                            : task.status === 'Cancelled'
                            ? 'var(--danger-light)'
                            : 'var(--warning-light)',
                        color:
                          task.status === 'Completed'
                            ? 'var(--success)'
                            : task.status === 'In Progress'
                            ? 'var(--primary)'
                            : task.status === 'Cancelled'
                            ? 'var(--danger)'
                            : 'var(--warning)',
                      }}
                    >
                      {task.status}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.85rem' }}>{formatDate(task.dueDate)}</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button className="card-action-btn" onClick={() => handleOpenEditModal(task)} title="Edit">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 20h9"></path>
                          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
                        </svg>
                      </button>
                      <button className="card-action-btn" onClick={() => handleDuplicateTask(task._id)} title="Duplicate">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                      </button>
                      <button
                        className="card-action-btn"
                        onClick={() => (archived === 'true' ? handleRestoreTask(task._id) : handleArchiveTask(task._id))}
                        title={archived === 'true' ? 'Restore' : 'Archive'}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="21 8 21 21 3 21 3 8"></polyline>
                          <rect x="1" y="3" width="22" height="5"></rect>
                          <line x1="10" y1="12" x2="14" y2="12"></line>
                        </svg>
                      </button>
                      <button className="card-action-btn delete" onClick={() => handleOpenDeleteConfirm(task._id)} title="Delete">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Table pagination navigation */}
          {pagination.pages > 1 && (
            <div className="flex-between" style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Page {pagination.page} of {pagination.pages} ({pagination.total} tasks)
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  disabled={pagination.page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Prev
                </button>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  disabled={pagination.page === pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Task Modal Editor */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        task={selectedTask}
      />

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete Task"
        message="Are you absolutely sure you want to delete this task? This action is permanent and cannot be undone."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmOpen(false)}
        confirmText="Delete Task"
        cancelText="Keep Task"
        type="danger"
      />
    </div>
  );
};

export default Tasks;
