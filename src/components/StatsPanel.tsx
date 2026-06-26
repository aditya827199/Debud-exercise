import React, { useState } from 'react';
import type { Stats } from '../types/user';

interface StatsPanelProps {
  stats: Stats;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => {
  const [localStats] = useState<Stats>(stats);

  const completionRate =
    localStats.totalTasks > 0
      ? Math.round((localStats.completedTasks / localStats.totalTasks) * 100)
      : 0;

  const statCards = [
    {
      id: 'stat-total-users',
      label: 'Team Members',
      value: localStats.totalUsers,
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
      color: '#6366f1',
    },
    {
      id: 'stat-total-tasks',
      label: 'Total Tasks',
      value: localStats.totalTasks,
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      ),
      color: '#8b5cf6',
    },
    {
      id: 'stat-completed',
      label: 'Completed',
      value: localStats.completedTasks,
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <path d="M22 4 12 14.01l-3-3" />
        </svg>
      ),
      color: '#10b981',
    },
    {
      id: 'stat-pending',
      label: 'Pending',
      value: localStats.pendingTasks,
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
      ),
      color: '#f59e0b',
    },
  ];

  return (
    <div className="stats-panel">
      <div className="stats-header">
        <h2 className="stats-title">Team Overview</h2>
        <div className="completion-badge" style={{ background: `${completionRate >= 50 ? '#10b981' : '#f59e0b'}22`, color: completionRate >= 50 ? '#10b981' : '#f59e0b' }}>
          {completionRate}% done
        </div>
      </div>

      <div className="stat-cards-grid">
        {statCards.map((card) => (
          <div key={card.id} id={card.id} className="stat-card">
            <div className="stat-icon" style={{ background: `${card.color}18`, color: card.color }}>
              {card.icon}
            </div>
            <div className="stat-info">
              <span className="stat-value">{card.value}</span>
              <span className="stat-label">{card.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="overall-progress">
        <div className="overall-progress-header">
          <span className="overall-progress-label">Overall Progress</span>
          <span className="overall-progress-pct">{completionRate}%</span>
        </div>
        <div className="overall-progress-track">
          <div
            className="overall-progress-fill"
            style={{ width: `${completionRate}%`, background: completionRate >= 50 ? '#10b981' : '#f59e0b' }}
          />
        </div>
      </div>
    </div>
  );
};

export default StatsPanel;
