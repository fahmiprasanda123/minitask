import React, { useState } from 'react';

interface TaskFormProps {
  onSubmit: (title: string, description: string) => Promise<void>;
  isLoading: boolean;
}

/**
 * Form component for creating a new task.
 * Includes validation and loading state.
 */
export const TaskForm: React.FC<TaskFormProps> = ({ onSubmit, isLoading }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    try {
      await onSubmit(title.trim(), description.trim());
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task.');
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h2 className="form-title">
        <span className="form-icon">✨</span>
        Create New Task
      </h2>

      <div className="form-group">
        <label htmlFor="task-title">Title *</label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task title..."
          maxLength={200}
          disabled={isLoading}
        />
      </div>

      <div className="form-group">
        <label htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description..."
          rows={3}
          disabled={isLoading}
        />
      </div>

      {error && <p className="form-error">{error}</p>}

      <button
        id="create-task-btn"
        type="submit"
        className="btn btn-primary"
        disabled={isLoading || !title.trim()}
      >
        {isLoading ? 'Creating...' : '+ Add Task'}
      </button>
    </form>
  );
};
