import React, { useEffect, useState } from 'react';
import type { AuditLog } from '../types';
import { fetchAuditLogs } from '../api';
import { StatusBadge } from './StatusBadge';

interface AuditLogModalProps {
  taskId: string | null;
  taskTitle?: string;
  onClose: () => void;
}

/**
 * Modal component for displaying audit log entries of a specific task.
 * Shows chronologically ordered history of status changes.
 */
export const AuditLogModal: React.FC<AuditLogModalProps> = ({
  taskId,
  taskTitle,
  onClose,
}) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!taskId) return;

    const loadLogs = async () => {
      setIsLoading(true);
      setError('');
      try {
        const result = await fetchAuditLogs(taskId);
        if (result.success && result.data) {
          setLogs(result.data);
        } else {
          setError(result.error || 'Failed to load audit logs.');
        }
      } catch {
        setError('Failed to load audit logs.');
      } finally {
        setIsLoading(false);
      }
    };

    loadLogs();
  }, [taskId]);

  if (!taskId) return null;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} id="audit-log-modal">
        <div className="modal__header">
          <div>
            <h2 className="modal__title">📜 Audit Log</h2>
            {taskTitle && <p className="modal__subtitle">{taskTitle}</p>}
          </div>
          <button className="modal__close" onClick={onClose} id="close-modal-btn">
            ✕
          </button>
        </div>

        <div className="modal__body">
          {isLoading && (
            <div className="modal__loading">
              <div className="spinner" />
              <p>Loading audit logs...</p>
            </div>
          )}

          {error && <p className="modal__error">{error}</p>}

          {!isLoading && !error && logs.length === 0 && (
            <div className="modal__empty">
              <p>📭 No audit log entries yet.</p>
              <p className="modal__empty-hint">
                Status changes will appear here.
              </p>
            </div>
          )}

          {!isLoading && logs.length > 0 && (
            <div className="audit-timeline">
              {logs.map((log, index) => (
                <div
                  key={log.id}
                  className="audit-entry"
                  id={`audit-entry-${index}`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="audit-entry__connector">
                    <div className="audit-entry__dot" />
                    {index < logs.length - 1 && <div className="audit-entry__line" />}
                  </div>
                  <div className="audit-entry__content">
                    <div className="audit-entry__transition">
                      <StatusBadge status={log.previousStatus} size="sm" />
                      <span className="audit-entry__arrow">→</span>
                      <StatusBadge status={log.newStatus} size="sm" />
                    </div>
                    <div className="audit-entry__details">
                      <span className="audit-entry__actor">
                        👤 {log.actor}
                      </span>
                      <span className="audit-entry__time">
                        🕐 {formatDate(log.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
