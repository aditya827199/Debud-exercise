import type { User, Role, Task } from '../types/user';

const generateId = (): string =>
  Math.random().toString(36).substring(2, 10);

const avatarColors = ['#6366f1', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#10b981'];

const generateAvatar = (name: string): string => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();
  const color = avatarColors[name.charCodeAt(0) % avatarColors.length];
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
      <circle cx="24" cy="24" r="24" fill="${color}"/>
      <text x="24" y="30" font-family="Inter,sans-serif" font-size="16" fill="white" text-anchor="middle" font-weight="600">${initials}</text>
    </svg>`
  )}`;
};

const SEED_USERS: Omit<User, 'id' | 'avatar' | 'joinedAt'>[] = [
  {
    name: 'Alexandra Chen',
    email: 'alex.chen@company.io',
    role: 'admin',
    tasks: [
      { id: generateId(), title: 'Review Q2 budget', completed: true, createdAt: new Date('2024-03-01') },
      { id: generateId(), title: 'Update team roadmap', completed: false, createdAt: new Date('2024-03-10') },
      { id: generateId(), title: 'Conduct performance reviews', completed: false, createdAt: new Date('2024-03-15') },
    ],
  },
  {
    name: 'John Martinez',
    email: 'john.m@company.io',
    role: 'developer',
    tasks: [
      { id: generateId(), title: 'Fix auth middleware', completed: true, createdAt: new Date('2024-03-05') },
      { id: generateId(), title: 'Integrate payment gateway', completed: false, createdAt: new Date('2024-03-12') },
    ],
  },
  {
    name: 'Priya Sharma',
    email: 'priya.s@company.io',
    role: 'designer',
    tasks: [
      { id: generateId(), title: 'Create onboarding screens', completed: false, createdAt: new Date('2024-03-08') },
      { id: generateId(), title: 'Update design system tokens', completed: true, createdAt: new Date('2024-03-02') },
      { id: generateId(), title: 'Prototype mobile nav', completed: false, createdAt: new Date('2024-03-18') },
    ],
  },
  {
    name: 'Marcus Williams',
    email: 'marcus.w@company.io',
    role: 'manager',
    tasks: [
      { id: generateId(), title: 'Sprint planning Q3', completed: false, createdAt: new Date('2024-03-20') },
      { id: generateId(), title: 'Stakeholder presentation', completed: true, createdAt: new Date('2024-03-07') },
    ],
  },
  {
    name: 'Sarah Kim',
    email: 'sarah.k@company.io',
    role: 'developer',
    tasks: [
      { id: generateId(), title: 'Migrate to TypeScript', completed: true, createdAt: new Date('2024-02-28') },
      { id: generateId(), title: 'Write unit tests', completed: false, createdAt: new Date('2024-03-14') },
      { id: generateId(), title: 'Optimize DB queries', completed: false, createdAt: new Date('2024-03-19') },
    ],
  },
  {
    name: 'David Okonkwo',
    email: 'david.o@company.io',
    role: 'developer',
    tasks: [
      { id: generateId(), title: 'Set up CI/CD pipeline', completed: true, createdAt: new Date('2024-03-03') },
      { id: generateId(), title: 'Kubernetes cluster config', completed: false, createdAt: new Date('2024-03-16') },
    ],
  },
  {
    name: 'Lily Thompson',
    email: 'lily.t@company.io',
    role: 'designer',
    tasks: [
      { id: generateId(), title: 'Brand identity refresh', completed: false, createdAt: new Date('2024-03-11') },
      { id: generateId(), title: 'Icon set v2', completed: true, createdAt: new Date('2024-03-06') },
    ],
  },
  {
    name: 'James Nakamura',
    email: 'james.n@company.io',
    role: 'admin',
    tasks: [
      { id: generateId(), title: 'Audit access permissions', completed: false, createdAt: new Date('2024-03-17') },
      { id: generateId(), title: 'Policy documentation', completed: true, createdAt: new Date('2024-03-09') },
      { id: generateId(), title: 'Vendor contract renewal', completed: false, createdAt: new Date('2024-03-21') },
    ],
  },
];

let _cachedUsers: User[] | null = null;

const buildUsers = (): User[] =>
  SEED_USERS.map((u, i) => ({
    ...u,
    id: generateId(),
    avatar: generateAvatar(u.name),
    joinedAt: new Date(2023, i % 12, (i * 3 + 1) % 28 + 1),
  }));

export const fetchUsers = (): Promise<User[]> =>
  new Promise((resolve) => {
    setTimeout(() => {
      if (!_cachedUsers) {
        _cachedUsers = buildUsers();
      }
      resolve(_cachedUsers);
    }, 900);
  });

export const searchUsers = (query: string, users: User[]): Promise<User[]> => {
  const delay = 300 + Math.random() * 500;
  return new Promise((resolve) => {
    setTimeout(() => {
      const q = query.toLowerCase().trim();
      if (!q) {
        resolve(users);
        return;
      }
      resolve(
        users.filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q)
        )
      );
    }, delay);
  });
};

export const addTaskToUser = (
  users: User[],
  userId: string,
  title: string
): Promise<User[]> =>
  new Promise((resolve) => {
    setTimeout(() => {
      const newTask: Task = {
        id: generateId(),
        title,
        completed: false,
        createdAt: new Date(),
      };
      const updated = users.map((u) =>
        u.id === userId ? { ...u, tasks: [...u.tasks, newTask] } : u
      );
      _cachedUsers = updated;
      resolve(updated);
    }, 400);
  });

export const toggleTaskCompletion = (
  users: User[],
  userId: string,
  taskId: string
): Promise<User[]> =>
  new Promise((resolve) => {
    setTimeout(() => {
      const updated = users.map((u) => {
        if (u.id !== userId) return u;
        return {
          ...u,
          tasks: u.tasks.map((t) =>
            t.id === taskId ? { ...t, completed: !t.completed } : t
          ),
        };
      });
      _cachedUsers = updated;
      resolve(updated);
    }, 250);
  });

export const getRoles = (): Role[] => ['admin', 'developer', 'designer', 'manager'];
