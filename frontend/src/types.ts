/**
 * Shared type definitions for the Mini Task Manager frontend.
 * These mirror the backend types for consistency.
 */

export type TaskStatus = 'to_do' | 'pending' | 'in_progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  taskId: string;
  taskTitle: string;
  actor: string;
  previousStatus: TaskStatus;
  newStatus: TaskStatus;
  timestamp: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  count?: number;
}

/**
 * Status display configuration.
 */
export const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bgColor: string; icon: string }> = {
  to_do: { label: 'To Do', color: '#6366f1', bgColor: '#eef2ff', icon: '📋' },
  pending: { label: 'Pending', color: '#f59e0b', bgColor: '#fffbeb', icon: '⏳' },
  in_progress: { label: 'In Progress', color: '#3b82f6', bgColor: '#eff6ff', icon: '🔄' },
  done: { label: 'Done', color: '#10b981', bgColor: '#ecfdf5', icon: '✅' },
};

/**
 * Valid next status for each current status.
 */
export const NEXT_STATUS: Record<TaskStatus, TaskStatus | null> = {
  to_do: 'pending',
  pending: 'in_progress',
  in_progress: 'done',
  done: null,
};

/**
 * Predefined actors for the dropdown.
 */
export const ACTORS = ['john.doe', 'jane.smith', 'admin', 'manager'];
