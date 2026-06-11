import React, { useState } from 'react';
import type { Task } from '../types';
import { NEXT_STATUS, ACTORS, STATUS_CONFIG } from '../types';
import { StatusBadge } from './StatusBadge';

interface TaskCardProps {
  task: Task;
  onUpdateStatus: (taskId: string, newStatus: string, actor: string) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
  onViewAuditLog: (taskId: string) => void;
}

/**
 * Individual task card component.
 * Shows task info, status, and action buttons.
 */
export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onUpdateStatus,
  onDelete,
  onViewAuditLog,
}) => {
  const [selectedActor, setSelectedActor] = useState(ACTORS[0]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  const nextStatus = NEXT_STATUS[task.status];
  const nextStatusConfig = nextStatus ? STATUS_CONFIG[nextStatus] : null;

  const handleAdvanceStatus = async () => {
    if (!nextStatus) return;
    setError('');
    setIsUpdating(true);
    try {
      await onUpdateStatus(task.id, nextStatus, selectedActor);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete task "${task.title}"? Audit logs will be preserved.`)) return;
    setIsDeleting(true);
    try {
      await onDelete(task.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task.');
      setIsDeleting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={`task-card task-card--${task.status}`} id={`task-${task.id}`}>
      <div className="task-card__header">
        <div className="task-card__info">
          <h3 className="task-card__title">{task.title}</h3>
          {task.description && (
            <p className="task-card__description">{task.description}</p>
          )}
        </div>
        <StatusBadge status={task.status} />
      </div>

      <div className="task-card__meta">
        <span className="task-card__date" title="Created">
          📅 Created: {formatDate(task.createdAt)}
        </span>
        {task.updatedAt !== task.createdAt && (
          <span className="task-card__date" title="Updated">
            🔄 Updated: {formatDate(task.updatedAt)}
          </span>
        )}
      </div>

      {error && <p className="task-card__error">{error}</p>}

      <div className="task-card__actions">
        {nextStatus && (
          <div className="task-card__advance">
            <select
              className="actor-select"
              value={selectedActor}
              onChange={(e) => setSelectedActor(e.target.value)}
              disabled={isUpdating}
              id={`actor-select-${task.id}`}
            >
              {ACTORS.map((actor) => (
                <option key={actor} value={actor}>
                  {actor}
                </option>
              ))}
            </select>
            <button
              className="btn btn-advance"
              onClick={handleAdvanceStatus}
              disabled={isUpdating}
              id={`advance-btn-${task.id}`}
              style={{
                backgroundColor: nextStatusConfig?.color,
                borderColor: nextStatusConfig?.color,
              }}
            >
              {isUpdating ? '...' : `→ ${nextStatusConfig?.label}`}
            </button>
          </div>
        )}

        <div className="task-card__secondary-actions">
          <button
            className="btn btn-ghost"
            onClick={() => onViewAuditLog(task.id)}
            id={`audit-log-btn-${task.id}`}
          >
            📜 Audit Log
          </button>
          <button
            className="btn btn-danger"
            onClick={handleDelete}
            disabled={isDeleting}
            id={`delete-btn-${task.id}`}
          >
            {isDeleting ? '...' : '🗑 Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};
