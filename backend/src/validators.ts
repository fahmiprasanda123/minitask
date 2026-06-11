import {
  TaskStatus,
  VALID_STATUSES,
  STATUS_TRANSITIONS,
  PREDEFINED_ACTORS,
  CreateTaskRequest,
  UpdateStatusRequest,
} from './types';

/**
 * Domain validators for the Mini Task Manager.
 *
 * All business rules are enforced here at the backend level.
 * The frontend may also validate for UX, but the backend is the source of truth.
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validate a create task request.
 */
export function validateCreateTask(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body is required.' };
  }

  const { title } = body as CreateTaskRequest;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return { valid: false, error: 'Title is required and must be a non-empty string.' };
  }

  if (title.trim().length > 200) {
    return { valid: false, error: 'Title must be 200 characters or less.' };
  }

  return { valid: true };
}

/**
 * Validate a status update request.
 * Returns a special "idempotent" flag when the status hasn't changed.
 */
export function validateStatusUpdate(
  body: unknown,
  currentStatus: TaskStatus
): ValidationResult & { idempotent?: boolean } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body is required.' };
  }

  const { status, actor } = body as UpdateStatusRequest;

  // Validate actor
  if (!actor || typeof actor !== 'string') {
    return { valid: false, error: 'Actor is required.' };
  }

  if (!PREDEFINED_ACTORS.includes(actor as typeof PREDEFINED_ACTORS[number])) {
    return {
      valid: false,
      error: `Invalid actor. Must be one of: ${PREDEFINED_ACTORS.join(', ')}`,
    };
  }

  // Validate status
  if (!status || typeof status !== 'string') {
    return { valid: false, error: 'Status is required.' };
  }

  if (!VALID_STATUSES.includes(status as TaskStatus)) {
    return {
      valid: false,
      error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
    };
  }

  // Idempotent check: if new status equals current status, it's a no-op
  if (status === currentStatus) {
    return { valid: true, idempotent: true };
  }

  // Validate status transition
  const allowedNextStatus = STATUS_TRANSITIONS[currentStatus];
  if (allowedNextStatus === null) {
    return {
      valid: false,
      error: `Task is already in terminal status "${currentStatus}". No further transitions allowed.`,
    };
  }

  if (status !== allowedNextStatus) {
    return {
      valid: false,
      error: `Invalid status transition. From "${currentStatus}", you can only move to "${allowedNextStatus}".`,
    };
  }

  return { valid: true };
}

/**
 * Check if a status value is valid.
 */
export function isValidStatus(status: string): status is TaskStatus {
  return VALID_STATUSES.includes(status as TaskStatus);
}
