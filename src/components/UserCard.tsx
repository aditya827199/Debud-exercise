import React, { useState } from 'react';
import type { User } from '../types/user';
import TaskForm from './TaskForm';

interface UserCardProps {
  user: User;
  onAddTask: (userId: string, title: string) => Promise<void>;
  onToggleTask: (userId: string, taskId: string) => Promise<void>;
}

const ROLE_COLORS: Record<string, string> = {
  admin: '#f43f5e',
  developer: '#6366f1',
  designer: '#ec4899',
  manager: '#f59e0b',
};

const UserCard: React.FC<UserCardProps> = ({ user, onAddTask, onToggleTask }) => {
  const [expanded, setExpanded] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const completedCount = user.tasks.filter((t) => t.completed).length;
  const totalCount = user.tasks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const roleColor = ROLE_COLORS[user.role] ?? '#94a3b8';

  const handleToggle = async (taskId: string) => {
    setTogglingId(taskId);
    await onToggleTask(user.id, taskId);
    setTogglingId(null);
  };

  return (
    <div className={`user-card ${expanded ? 'user-card--expanded' : ''}`}>
      <div className="user-card-header" onClick={() => setExpanded((p) => !p)}>
        <img src={user.avatar} alt={user.name} className="user-avatar" />
        <div className="user-info">
          <h3 className="user-name">{user.name}</h3>
          <p className="user-email">{user.email}</p>
          <span className="user-role-badge" style={{ background: `${roleColor}22`, color: roleColor, borderColor: `${roleColor}44` }}>
            {user.role}
          </span>
        </div>
        <div className="user-stats-mini">
          <div className="mini-stat">
            <span className="mini-stat-value">{totalCount}</span>
            <span className="mini-stat-label">tasks</span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-value" style={{ color: '#10b981' }}>{completedCount}</span>
            <span className="mini-stat-label">done</span>
          </div>
          <svg
            className={`expand-icon ${expanded ? 'rotated' : ''}`}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>

      {expanded && (
        <div className="user-card-body">
          <div className="progress-bar-wrapper">
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="progress-label">{progressPct}% complete</span>
          </div>

          <ul className="task-list">
            {user.tasks.length === 0 && (
              <li className="task-empty">No tasks yet. Add one below.</li>
            )}
            {user.tasks.map((task) => (
              <li key={task.id} className={`task-item ${task.completed ? 'task-item--done' : ''}`}>
                <button
                  id={`toggle-task-${task.id}`}
                  className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                  onClick={() => handleToggle(task.id)}
                  disabled={togglingId === task.id}
                  aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                >
                  {task.completed && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </button>
                <span className="task-title">{task.title}</span>
                {togglingId === task.id && <span className="task-toggling-indicator" />}
              </li>
            ))}
          </ul>

          <TaskForm userId={user.id} onAddTask={onAddTask} />
        </div>
      )}
    </div>
  );
};

export default UserCard;
