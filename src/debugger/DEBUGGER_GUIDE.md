# DEBUGGER GUIDE — Team Task Dashboard
## Three Hidden Logical Bugs

---

## BUG #1 — STALE CLOSURE SEARCH BUG

### Files Involved
- `src/components/SearchBar.tsx`
- `src/hooks/useUsers.ts`

### Exact Line Numbers

**`SearchBar.tsx` — lines 9–12:**
```tsx
const handleChange = React.useCallback(
  (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  },
  []   // ← empty dep array captures the initial `onChange` reference
);
```

**`useUsers.ts` — lines 55–63:**
```ts
const handleSearchChange = useCallback(
  (query: string) => {
    setSearchQuery(query);
    if (!loading) {
      applyFiltersAndSort(query, selectedRole, sortField, sortOrder, users);
    }
  },
  [selectedRole, sortField, sortOrder, loading]  // ← `users` is missing
);
```

### Root Cause
Two compounding stale-closure issues:

1. **SearchBar** memoises `handleChange` with an empty dependency array. When the parent
   (`useUsers`) creates a **new** `setSearchQuery` reference (because `selectedRole` or sort
   options change), the child `SearchBar` still holds the old function reference captured at
   mount time. Any value that "flows through" `onChange` will call the stale handler.

2. **`handleSearchChange`** inside `useUsers` is itself created with `useCallback` but its
   dependency array omits `users`. After role filters or sort options change, `useUsers`
   re-creates `handleSearchChange`, but it still closes over the *previous* snapshot of
   `users`. When you type a new search, `applyFiltersAndSort` receives an outdated user list
   that may no longer match the latest API cache — so results blend old and new data.

### How to Reproduce
1. Wait for data to load.
2. Search for "john" — results appear correctly.
3. Change the role filter (e.g., "Developer") and change it back to "All".
4. Now search "alex" — the results may partially reflect the previous filter state.
5. Repeat with rapid filter+search changes to make the stale data visible.

### Correct Fix

**SearchBar.tsx:**
```tsx
// Add `onChange` to the dependency array:
const handleChange = React.useCallback(
  (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  },
  [onChange]   // ← correct
);
```

**useUsers.ts:**
```ts
const handleSearchChange = useCallback(
  (query: string) => {
    setSearchQuery(query);
    if (!loading) {
      applyFiltersAndSort(query, selectedRole, sortField, sortOrder, users);
    }
  },
  [selectedRole, sortField, sortOrder, loading, users, applyFiltersAndSort]  // ← add `users`
);
```

---

## BUG #2 — PARENT-CHILD STATE DESYNC

### Files Involved
- `src/App.tsx`
- `src/components/StatsPanel.tsx`

### Exact Line Numbers

**`StatsPanel.tsx` — line 8:**
```tsx
const [localStats] = useState<Stats>(stats);
//     ^^^^^^^^^^^
// Initialises local state from the `stats` prop exactly once.
// React never re-runs this initialiser on subsequent renders.
// When the parent passes a *new* `stats` object, `localStats` stays frozen.
```

The component then renders using `localStats`, not `stats`:
```tsx
// lines 12–17 — all reads are from localStats, not props
const completionRate =
  localStats.totalTasks > 0
    ? Math.round((localStats.completedTasks / localStats.totalTasks) * 100)
    : 0;
```

**`App.tsx` — lines 27–37** correctly computes live stats via `useMemo`
and passes them to `<StatsPanel stats={stats} />`, but `StatsPanel` ignores the updated prop
because it reads from frozen `localStats`.

### Root Cause
`useState(initialValue)` only uses the `initialValue` on the **first render**. After that,
React ignores changes to the argument. Because `StatsPanel` destructures `localStats` from
`useState` with no setter call or `useEffect` to re-sync, the panel is permanently frozen at
the values it received when the component first mounted.

The task list updates correctly because `UserCard` reads directly from `user.tasks`. But
`StatsPanel` is an isolated subtree that never hears about the mutation.

### How to Reproduce
1. Load the dashboard and note the "Completed" statistic (e.g., 6).
2. Expand any user card and toggle a task to complete.
3. The task row gains a strikethrough and a green checkbox immediately.
4. Look at the **StatsPanel** — "Completed" still shows the old number.
5. The number only corrects itself if the whole page is hard-refreshed.

### Correct Fix

**Option A — remove local state and read directly from props:**
```tsx
// StatsPanel.tsx
const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => {
  const completionRate = stats.totalTasks > 0
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
    : 0;
  // Replace all `localStats.*` with `stats.*`
};
```

**Option B — sync with useEffect (acceptable but verbose):**
```tsx
const [localStats, setLocalStats] = useState<Stats>(stats);
useEffect(() => {
  setLocalStats(stats);
}, [stats]);
```

---

## BUG #3 — ASYNC SEARCH RACE CONDITION

### Files Involved
- `src/services/api.ts`
- `src/hooks/useUsers.ts`

### Exact Line Numbers

**`api.ts` — lines 84–100 (`searchUsers` function):**
```ts
export const searchUsers = (query: string, users: User[]): Promise<User[]> => {
  const delay = 300 + Math.random() * 500;   // ← random 300–800 ms
  return new Promise((resolve) => {
    setTimeout(() => { ... resolve(results); }, delay);
  });
  // No AbortController. No way to cancel an in-flight request.
};
```

**`useUsers.ts` — lines 34–47 (`applyFiltersAndSort`):**
```ts
const applyFiltersAndSort = useCallback(
  (query, role, field, order, base) => {
    const requestId = ++latestRequestId.current;
    // ...
    searchUsers(query, roleFiltered).then((results) => {
      const sorted = [...results].sort(...);
      if (requestId === latestRequestId.current) {   // ← guard exists…
        setFilteredUsers(sorted);
      }
    });
  },
  []    // ← but applyFiltersAndSort is memoised with an empty dep array,
        //   so `latestRequestId` is always the same ref — this part works.
);
```

The guard (`requestId === latestRequestId.current`) is present but the real problem is
that the **race window is very wide** (random 300–800 ms delay). The `handleSearchChange`
is itself stale (Bug #1), so when a user types "j" → "jo" → "john":

- Request for "j" takes 750 ms
- Request for "jo" takes 320 ms  ← resolves first, sets filteredUsers
- Request for "john" takes 410 ms ← resolves second
- Request for "j" resolves at 750 ms — the `requestId` guard *should* discard it, but
  because `handleSearchChange` is stale and may call `applyFiltersAndSort` multiple times
  with the **same** `latestRequestId` value, the guard can be defeated.

The secondary issue: `applyFiltersAndSort` has an empty dependency array. When `users`
changes between mount and query, the closed-over `users` value inside the callback is stale,
so results for an older query can silently win when combined with the stale-closure bug.

### How to Reproduce
1. Open the app with browser DevTools Network tab (throttle to "Slow 3G" for best results).
2. Rapidly type: `a` → `al` → `ale` → `alex`.
3. Watch the user list flicker — you'll see it momentarily show results for "a" or "al"
   after "alex" should have taken over.
4. Alternatively, add `console.log('resolved for:', query)` inside `searchUsers` and observe
   out-of-order resolution in the console.

### Correct Fix
Use a cancellation flag inside `searchUsers` or handle it with an AbortController pattern
at the hook level:

**`useUsers.ts` — inside `applyFiltersAndSort`:**
```ts
const applyFiltersAndSort = useCallback(
  (query, role, field, order, base) => {
    const requestId = ++latestRequestId.current;
    let cancelled = false;                       // ← local cancel flag

    let roleFiltered = role === 'all' ? base : base.filter(u => u.role === role);

    searchUsers(query, roleFiltered).then((results) => {
      if (cancelled || requestId !== latestRequestId.current) return;
      const sorted = [...results].sort(...);
      setFilteredUsers(sorted);
    });

    return () => { cancelled = true; };         // ← cleanup
  },
  []
);
```

Or alternatively, add proper `AbortController` support to `searchUsers` in `api.ts` and
call `controller.abort()` before issuing a new request.

---

*This guide is for debugging exercise purposes only. Do not import this file in any component.*
