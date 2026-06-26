import React, { useState } from 'react';

interface TaskFormProps {
  userId: string;
  onAddTask: (userId: string, title: string) => Promise<void>;
}

const TaskForm: React.FC<TaskFormProps> = ({ userId, onAddTask }) => {
  const [title, setTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Task title cannot be empty.');
      return;
    }
    if (trimmed.length > 100) {
      setError('Task title must be under 100 characters.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onAddTask(userId, trimmed);
      setTitle('');
    } catch {
      setError('Failed to add task. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      {error && <p className="task-form-error">{error}</p>}
      <div className="task-form-row">
        <input
          id={`task-input-${userId}`}
          type="text"
          className="task-input"
          placeholder="New task title…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={submitting}
          maxLength={100}
        />
        <button
          id={`task-submit-${userId}`}
          type="submit"
          className="task-submit-btn"
          disabled={submitting || !title.trim()}
        >
          {submitting ? (
            <span className="btn-spinner" />
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14" />
            </svg>
          )}
          {submitting ? 'Adding…' : 'Add'}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;
