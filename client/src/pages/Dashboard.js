import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useSocket } from '../context/SocketContext.js';
import { useToast } from '../context/ToastContext.js';
import { formatDate } from '../utils/formatDate.js';
import { Link, useNavigate } from 'react-router-dom';

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const socket = useSocket();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
    } catch (error) {
      console.error('[Dashboard] Error fetching analytics:', error.message);
      showToast('Failed to load dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Listen for real-time task updates to sync dashboard stats
  useEffect(() => {
    if (socket) {
      const handleTaskChange = () => {
        // Silently reload dashboard stats to keep them fresh
        fetchDashboardData();
      };

      socket.on('task_created', handleTaskChange);
      socket.on('task_updated', handleTaskChange);
      socket.on('task_deleted', handleTaskChange);

      return () => {
        socket.off('task_created', handleTaskChange);
        socket.off('task_updated', handleTaskChange);
        socket.off('task_deleted', handleTaskChange);
      };
    }
  }, [socket]);

  // Greeting helper
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning';
    if (hours < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div className="skeleton" style={{ height: '140px', borderRadius: 'var(--radius-lg)' }} />
        <div className="stats-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton" style={{ height: '100px', borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-lg)' }} />
          <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-lg)' }} />
        </div>
      </div>
    );
  }

  const { user, counts, rates, categoryStats, priorityStats, weeklyActivity, recentTasks, upcomingTasks } = data || {};

  // Circle Gauge configurations
  const radius = 60;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * (rates?.completionRate || 0)) / 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Welcome Banner */}
      <div className="welcome-card">
        <h1 className="welcome-title">
          {getGreeting()}, {user?.name}!
        </h1>
        <p className="welcome-date">
          Here is an overview of your workspace for today. You have{' '}
          <strong style={{ textDecoration: 'underline' }}>{counts?.pending} active tasks</strong> remaining.
        </p>
      </div>

      {/* Stats Counters Grid */}
      <div className="stats-grid">
        {/* Total */}
        <div className="stat-card">
          <div className="stat-icon-box total">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="9" y1="9" x2="15" y2="9"></line>
              <line x1="9" y1="13" x2="15" y2="13"></line>
              <line x1="9" y1="17" x2="13" y2="17"></line>
            </svg>
          </div>
          <div className="stat-details">
            <span className="stat-value">{counts?.total}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
        </div>

        {/* Pending */}
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/tasks?status=Pending')}>
          <div className="stat-icon-box pending">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <div className="stat-details">
            <span className="stat-value">{counts?.pending}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>

        {/* Completed */}
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/tasks?status=Completed')}>
          <div className="stat-icon-box completed">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <div className="stat-details">
            <span className="stat-value">{counts?.completed}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>

        {/* Overdue */}
        <div className="stat-card">
          <div className="stat-icon-box overdue">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
          <div className="stat-details">
            <span className="stat-value">{counts?.overdue}</span>
            <span className="stat-label">Overdue</span>
          </div>
        </div>
      </div>

      {/* Main Layout Row: Chart and Circular Progress Ring */}
      <div className="dashboard-layout-grid">
        {/* Weekly Activity SVG Chart */}
        <div className="dashboard-panel-card">
          <h3 className="panel-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5">
              <line x1="18" y1="20" x2="18" y2="10"></line>
              <line x1="12" y1="20" x2="12" y2="4"></line>
              <line x1="6" y1="20" x2="6" y2="14"></line>
            </svg>
            Weekly Activity Trends
          </h3>
          <div className="svg-chart-container">
            {weeklyActivity && weeklyActivity.length > 0 ? (
              <svg viewBox="0 0 500 240" className="chart-svg" style={{ width: '100%' }}>
                {/* Horizontal grid lines */}
                <line x1="40" y1="40" x2="480" y2="40" stroke="var(--border)" strokeDasharray="4 4" />
                <line x1="40" y1="90" x2="480" y2="90" stroke="var(--border)" strokeDasharray="4 4" />
                <line x1="40" y1="140" x2="480" y2="140" stroke="var(--border)" strokeDasharray="4 4" />
                <line x1="40" y1="190" x2="480" y2="190" stroke="var(--border)" />

                {/* Draw bars */}
                {weeklyActivity.map((dayData, index) => {
                  const xBase = 50 + index * 60;
                  // Max range calculation (cap at 10 for drawing height scale)
                  const heightScale = 15; // pixels per task
                  const createdHeight = Math.min(dayData.created * heightScale, 130);
                  const completedHeight = Math.min(dayData.completed * heightScale, 130);

                  return (
                    <g key={dayData.day}>
                      {/* Created bar */}
                      <rect
                        x={xBase}
                        y={190 - createdHeight}
                        width="16"
                        height={createdHeight}
                        fill="var(--primary)"
                        opacity="0.8"
                        rx="3"
                        title={`Created: ${dayData.created}`}
                      />
                      {/* Completed bar */}
                      <rect
                        x={xBase + 20}
                        y={190 - completedHeight}
                        width="16"
                        height={completedHeight}
                        fill="var(--success)"
                        opacity="0.8"
                        rx="3"
                        title={`Completed: ${dayData.completed}`}
                      />
                      {/* Label */}
                      <text
                        x={xBase + 18}
                        y="210"
                        fill="var(--text-muted)"
                        fontSize="10"
                        textAnchor="middle"
                        fontWeight="500"
                      >
                        {dayData.day}
                      </text>
                    </g>
                  );
                })}

                {/* Y Axis markings */}
                <text x="30" y="45" fill="var(--text-muted)" fontSize="9" textAnchor="end">High</text>
                <text x="30" y="115" fill="var(--text-muted)" fontSize="9" textAnchor="end">Med</text>
                <text x="30" y="195" fill="var(--text-muted)" fontSize="9" textAnchor="end">0</text>
              </svg>
            ) : (
              <div style={{ color: 'var(--text-muted)' }}>No recent activity to display</div>
            )}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '10px', fontSize: '0.8rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: 'var(--primary)' }} />
              Tasks Created
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: 'var(--success)' }} />
              Tasks Completed
            </span>
          </div>
        </div>

        {/* Circular Progress Gauge */}
        <div className="dashboard-panel-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <h3 className="panel-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            Completion Rate
          </h3>
          <div className="completion-ring-box">
            <svg width="160" height="160" viewBox="0 0 160 160">
              {/* Background circle */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke="var(--border)"
                strokeWidth={strokeWidth}
              />
              {/* Foreground circle */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke="var(--success)"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform="rotate(-90 80 80)"
                style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
              />
              {/* Central Text */}
              <text x="80" y="80" className="completion-percentage-text">
                {rates?.completionRate}%
              </text>
            </svg>
          </div>
          <div style={{ textAlign: 'center', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            You have finished <strong>{counts?.completed}</strong> of your <strong>{counts?.total}</strong> total tasks.
          </div>
        </div>
      </div>

      {/* Grid: Upcoming deadlines and Category Breakdowns */}
      <div className="charts-grid">
        
        {/* Upcoming Tasks */}
        <div className="dashboard-panel-card">
          <h3 className="panel-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2.5">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            Upcoming Deadlines
          </h3>
          <div className="dashboard-list">
            {upcomingTasks && upcomingTasks.length > 0 ? (
              upcomingTasks.map((task) => (
                <div key={task._id} className="list-item-task">
                  <div className="list-item-left">
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor:
                          task.priority === 'Urgent'
                            ? 'var(--danger)'
                            : task.priority === 'High'
                            ? 'var(--warning)'
                            : 'var(--primary)',
                      }}
                    />
                    <div>
                      <div className="list-item-title">{task.title}</div>
                      <div className="list-item-meta">
                        <span>{task.category}</span>
                        <span>•</span>
                        <span>Est: {task.estimatedHours || 0}h</span>
                      </div>
                    </div>
                  </div>
                  <span
                    className="badge"
                    style={{
                      backgroundColor: 'var(--warning-light)',
                      color: 'var(--warning)',
                      fontSize: '0.7rem',
                    }}
                  >
                    {formatDate(task.dueDate)}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                No upcoming deadlines. Excellent job!
              </div>
            )}
          </div>
        </div>

        {/* Category breakdown (with progress bars) */}
        <div className="dashboard-panel-card">
          <h3 className="panel-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--secondary)" strokeWidth="2.5">
              <rect x="3" y="3" width="7" height="9"></rect>
              <rect x="14" y="3" width="7" height="5"></rect>
              <rect x="14" y="12" width="7" height="9"></rect>
              <rect x="3" y="16" width="7" height="5"></rect>
            </svg>
            Task Category Distribution
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '10px' }}>
            {categoryStats &&
              Object.entries(categoryStats).map(([category, count]) => {
                const percentage = counts?.total > 0 ? Math.round((count / counts.total) * 100) : 0;
                return (
                  <div key={category} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div className="flex-between" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      <span>{category}</span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {count} tasks ({percentage}%)
                      </span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div
                      style={{
                        width: '100%',
                        height: '8px',
                        backgroundColor: 'var(--border)',
                        borderRadius: '4px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${percentage}%`,
                          height: '100%',
                          backgroundColor:
                            category === 'Work'
                              ? 'var(--primary)'
                              : category === 'Personal'
                              ? 'var(--success)'
                              : category === 'Study'
                              ? 'var(--warning)'
                              : 'var(--secondary)',
                          borderRadius: '4px',
                          transition: 'width 0.5s ease-out',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
