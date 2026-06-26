import React from 'react';
import type { User } from '../types/user';
import UserCard from './UserCard';
import LoadingSpinner from './LoadingSpinner';

interface UserListProps {
  users: User[];
  loading: boolean;
  onAddTask: (userId: string, title: string) => Promise<void>;
  onToggleTask: (userId: string, taskId: string) => Promise<void>;
  searchQuery: string;
}

const UserList: React.FC<UserListProps> = ({
  users,
  loading,
  onAddTask,
  onToggleTask,
  searchQuery,
}) => {
  if (loading) {
    return <LoadingSpinner message="Fetching team members…" />;
  }

  if (users.length === 0) {
    return (
      <div className="empty-state">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
        <h3 className="empty-title">No users found</h3>
        <p className="empty-desc">
          {searchQuery
            ? `No users match "${searchQuery}". Try a different search.`
            : 'No users match the current filter.'}
        </p>
      </div>
    );
  }

  return (
    <div className="user-list">
      {users.map((user) => (
        <UserCard
          key={user.id}
          user={user}
          onAddTask={onAddTask}
          onToggleTask={onToggleTask}
        />
      ))}
    </div>
  );
};

export default UserList;
