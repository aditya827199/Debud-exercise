import React, { useMemo } from 'react';
import { useUsers } from './hooks/useUsers';
import type { Stats } from './types/user';
import SearchBar from './components/SearchBar';
import FilterPanel from './components/FilterPanel';
import UserList from './components/UserList';
import StatsPanel from './components/StatsPanel';
import './App.css';

const App: React.FC = () => {
  const {
    users,
    filteredUsers,
    loading,
    searchQuery,
    selectedRole,
    sortField,
    sortOrder,
    setSearchQuery,
    setSelectedRole,
    setSortField,
    setSortOrder,
    addTask,
    toggleTask,
  } = useUsers();

  const stats = useMemo<Stats>(() => {
    const totalTasks = users.reduce((sum, u) => sum + u.tasks.length, 0);
    const completedTasks = users.reduce(
      (sum, u) => sum + u.tasks.filter((t) => t.completed).length,
      0
    );
    return {
      totalUsers: users.length,
      totalTasks,
      completedTasks,
      pendingTasks: totalTasks - completedTasks,
    };
  }, [users]);

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          </div>
          <div>
            <h1 className="header-title">Team Task Dashboard</h1>
            <p className="header-subtitle">Manage your team's workload</p>
          </div>
        </div>
        <div className="header-meta">
          <span className="header-date">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </span>
        </div>
      </header>

      <main className="app-main">
        <aside className="app-sidebar">
          {!loading && <StatsPanel stats={stats} />}

          <FilterPanel
            selectedRole={selectedRole}
            onRoleChange={setSelectedRole}
            sortField={sortField}
            onSortFieldChange={setSortField}
            sortOrder={sortOrder}
            onSortOrderChange={setSortOrder}
            totalCount={users.length}
            filteredCount={filteredUsers.length}
          />
        </aside>

        <section className="app-content">
          <div className="content-toolbar">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>

          <UserList
            users={filteredUsers}
            loading={loading}
            onAddTask={addTask}
            onToggleTask={toggleTask}
            searchQuery={searchQuery}
          />
        </section>
      </main>
    </div>
  );
};

export default App;
