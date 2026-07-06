import React, { useEffect } from 'react';
import useForm from '../hooks/useForm.js';

export const TaskModal = ({ isOpen, onClose, onSubmit, task = null }) => {
  const initialValues = {
    title: '',
    description: '',
    category: 'Work',
    priority: 'Medium',
    status: 'Pending',
    estimatedHours: 0,
    dueDate: '',
    labelsString: '',
  };

  const validate = (values) => {
    const errors = {};
    if (!values.title || values.title.trim() === '') {
      errors.title = 'Title is required';
    } else if (values.title.length > 100) {
      errors.title = 'Title cannot exceed 100 characters';
    }
    
    if (values.estimatedHours !== undefined) {
      const hours = Number(values.estimatedHours);
      if (isNaN(hours) || hours < 0) {
        errors.estimatedHours = 'Estimated hours must be a positive number';
      }
    }
    return errors;
  };

  const {
    values,
    setValues,
    errors,
    setErrors,
    handleChange,
    resetForm,
  } = useForm(initialValues, validate);

  // Sync task data if in edit mode
  useEffect(() => {
    if (task) {
      setValues({
        title: task.title || '',
        description: task.description || '',
        category: task.category || 'Work',
        priority: task.priority || 'Medium',
        status: task.status || 'Pending',
        estimatedHours: task.estimatedHours || 0,
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        labelsString: task.labels ? task.labels.join(', ') : '',
      });
    } else {
      resetForm();
    }
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Split labels
    const labels = values.labelsString
      ? values.labelsString
          .split(',')
          .map((lbl) => lbl.trim())
          .filter((lbl) => lbl !== '')
      : [];

    const taskPayload = {
      title: values.title,
      description: values.description,
      category: values.category,
      priority: values.priority,
      status: values.status,
      estimatedHours: Number(values.estimatedHours),
      dueDate: values.dueDate || null,
      labels,
    };

    onSubmit(taskPayload);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task ? 'Edit Task' : 'Create Task'}</h2>
          <button className="modal-close-btn" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <form onSubmit={handleFormSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Title */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Task Title <span style={{ color: 'var(--danger)' }}>*</span></label>
              <input
                type="text"
                name="title"
                value={values.title}
                onChange={handleChange}
                className="form-control"
                placeholder="e.g. Implement Socket connection"
              />
              {errors.title && <span className="form-error-msg">{errors.title}</span>}
            </div>

            {/* Description */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Description</label>
              <textarea
                name="description"
                value={values.description}
                onChange={handleChange}
                className="form-control"
                placeholder="Details about the task..."
                rows="3"
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Grid for parameters */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              
              {/* Category */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Category</label>
                <select
                  name="category"
                  value={values.category}
                  onChange={handleChange}
                  className="form-control"
                >
                  <option value="Work">Work</option>
                  <option value="Personal">Personal</option>
                  <option value="Study">Study</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Finance">Finance</option>
                  <option value="Travel">Travel</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              {/* Priority */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Priority</label>
                <select
                  name="priority"
                  value={values.priority}
                  onChange={handleChange}
                  className="form-control"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              {/* Status */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Status</label>
                <select
                  name="status"
                  value={values.status}
                  onChange={handleChange}
                  className="form-control"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              {/* Estimated Hours */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Estimated Hours</label>
                <input
                  type="number"
                  name="estimatedHours"
                  value={values.estimatedHours}
                  onChange={handleChange}
                  className="form-control"
                  min="0"
                  step="0.5"
                />
                {errors.estimatedHours && <span className="form-error-msg">{errors.estimatedHours}</span>}
              </div>
            </div>

            {/* Grid for date / labels */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              
              {/* Due date */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Due Date</label>
                <input
                  type="date"
                  name="dueDate"
                  value={values.dueDate}
                  onChange={handleChange}
                  className="form-control"
                />
              </div>

              {/* Labels */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Labels (comma-separated)</label>
                <input
                  type="text"
                  name="labelsString"
                  value={values.labelsString}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g. backend, urgent, ui"
                />
              </div>
            </div>

          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
