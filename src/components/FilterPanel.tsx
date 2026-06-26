import React from 'react';
import type { Role, SortField, SortOrder } from '../types/user';

interface FilterPanelProps {
  selectedRole: Role | 'all';
  onRoleChange: (role: Role | 'all') => void;
  sortField: SortField;
  onSortFieldChange: (field: SortField) => void;
  sortOrder: SortOrder;
  onSortOrderChange: (order: SortOrder) => void;
  totalCount: number;
  filteredCount: number;
}

const ROLES: { value: Role | 'all'; label: string; color: string }[] = [
  { value: 'all', label: 'All Roles', color: '#94a3b8' },
  { value: 'admin', label: 'Admin', color: '#f43f5e' },
  { value: 'developer', label: 'Developer', color: '#6366f1' },
  { value: 'designer', label: 'Designer', color: '#ec4899' },
  { value: 'manager', label: 'Manager', color: '#f59e0b' },
];

const SORT_FIELDS: { value: SortField; label: string }[] = [
  { value: 'name', label: 'Name' },
  { value: 'role', label: 'Role' },
  { value: 'tasks', label: 'Task Count' },
];

const FilterPanel: React.FC<FilterPanelProps> = ({
  selectedRole,
  onRoleChange,
  sortField,
  onSortFieldChange,
  sortOrder,
  onSortOrderChange,
  totalCount,
  filteredCount,
}) => {
  return (
    <div className="filter-panel">
      <div className="filter-section">
        <p className="filter-label">Filter by Role</p>
        <div className="role-chips">
          {ROLES.map((r) => (
            <button
              key={r.value}
              id={`role-filter-${r.value}`}
              className={`role-chip ${selectedRole === r.value ? 'active' : ''}`}
              style={selectedRole === r.value ? { background: r.color, borderColor: r.color } : {}}
              onClick={() => onRoleChange(r.value)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <p className="filter-label">Sort By</p>
        <div className="sort-controls">
          <select
            id="sort-field-select"
            className="sort-select"
            value={sortField}
            onChange={(e) => onSortFieldChange(e.target.value as SortField)}
          >
            {SORT_FIELDS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <button
            id="sort-order-toggle"
            className="sort-order-btn"
            onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
            title={`Currently ${sortOrder === 'asc' ? 'ascending' : 'descending'}`}
          >
            {sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
          </button>
        </div>
      </div>

      <div className="filter-results-badge">
        <span className="results-count">{filteredCount}</span>
        <span className="results-label"> of {totalCount} users</span>
      </div>
    </div>
  );
};

export default FilterPanel;
