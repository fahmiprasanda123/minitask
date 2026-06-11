/**
 * Core type definitions for the Mini Task Manager.
 *
 * Status Flow: to_do → pending → in_progress → done
 * This is enforced at the domain level via validators.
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

/**
 * Request body for creating a new task.
 */
export interface CreateTaskRequest {
  title: string;
  description?: string;
}

/**
 * Request body for updating task status.
 */
export interface UpdateStatusRequest {
  status: TaskStatus;
  actor: string;
}

/**
 * Predefined list of actors (users) for the system.
 * In a real application, this would come from an auth system.
 */
export const PREDEFINED_ACTORS = [
  'john.doe',
  'jane.smith',
  'admin',
  'manager',
] as const;

/**
 * Valid status transitions.
 * Each key maps to the only valid next status.
 */
export const STATUS_TRANSITIONS: Record<TaskStatus, TaskStatus | null> = {
  to_do: 'pending',
  pending: 'in_progress',
  in_progress: 'done',
  done: null, // terminal state
};

/**
 * All valid statuses for validation.
 */
export const VALID_STATUSES: TaskStatus[] = [
  'to_do',
  'pending',
  'in_progress',
  'done',
];
