import { useState, useEffect, useCallback, useRef } from 'react';
import type { User, Role, SortField, SortOrder } from '../types/user';
import { fetchUsers, searchUsers, addTaskToUser, toggleTaskCompletion } from '../services/api';

interface UseUsersReturn {
  users: User[];
  filteredUsers: User[];
  loading: boolean;
  searchQuery: string;
  selectedRole: Role | 'all';
  sortField: SortField;
  sortOrder: SortOrder;
  setSearchQuery: (q: string) => void;
  setSelectedRole: (r: Role | 'all') => void;
  setSortField: (f: SortField) => void;
  setSortOrder: (o: SortOrder) => void;
  addTask: (userId: string, title: string) => Promise<void>;
  toggleTask: (userId: string, taskId: string) => Promise<void>;
}

export const useUsers = (): UseUsersReturn => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role | 'all'>('all');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const latestRequestId = useRef(0);

  useEffect(() => {
    fetchUsers().then((data) => {
      setUsers(data);
      setFilteredUsers(data);
      setLoading(false);
    });
  }, []);

  const applyFiltersAndSort = useCallback(
    (query: string, role: Role | 'all', field: SortField, order: SortOrder, base: User[]) => {
      const requestId = ++latestRequestId.current;

      let roleFiltered = role === 'all' ? base : base.filter((u) => u.role === role);

      searchUsers(query, roleFiltered).then((results) => {
        const sorted = [...results].sort((a, b) => {
          let cmp = 0;
          if (field === 'name') cmp = a.name.localeCompare(b.name);
          else if (field === 'role') cmp = a.role.localeCompare(b.role);
          else if (field === 'tasks') cmp = a.tasks.length - b.tasks.length;
          return order === 'asc' ? cmp : -cmp;
        });
        if (requestId === latestRequestId.current) {
          setFilteredUsers(sorted);
        }
      });
    },
    []
  );

  useEffect(() => {
    if (!loading) {
      applyFiltersAndSort(searchQuery, selectedRole, sortField, sortOrder, users);
    }
  }, [selectedRole, sortField, sortOrder, users, loading]);

  const handleSearchChange = useCallback(
    (query: string) => {
      setSearchQuery(query);
      if (!loading) {
        applyFiltersAndSort(query, selectedRole, sortField, sortOrder, users);
      }
    },
    [selectedRole, sortField, sortOrder, loading]
  );

  const addTask = useCallback(
    async (userId: string, title: string) => {
      const updated = await addTaskToUser(users, userId, title);
      setUsers(updated);
    },
    [users]
  );

  const toggleTask = useCallback(
    async (userId: string, taskId: string) => {
      const updated = await toggleTaskCompletion(users, userId, taskId);
      setUsers(updated);
    },
    [users]
  );

  return {
    users,
    filteredUsers,
    loading,
    searchQuery,
    selectedRole,
    sortField,
    sortOrder,
    setSearchQuery: handleSearchChange,
    setSelectedRole,
    setSortField,
    setSortOrder,
    addTask,
    toggleTask,
  };
};
