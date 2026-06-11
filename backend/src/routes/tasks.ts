import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  Task,
  AuditLog,
  CreateTaskRequest,
  UpdateStatusRequest,
  PREDEFINED_ACTORS,
  STATUS_TRANSITIONS,
} from '../types';
import {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  addAuditLog,
  getAuditLogsByTaskId,
} from '../store';
import { validateCreateTask, validateStatusUpdate } from '../validators';

const router = Router();

/**
 * GET /api/tasks
 * List all tasks, sorted by creation date (newest first).
 */
router.get('/', (_req: Request, res: Response) => {
  const tasks = getAllTasks();
  res.json({
    success: true,
    data: tasks,
    count: tasks.length,
  });
});

/**
 * POST /api/tasks
 * Create a new task. Initial status is always 'to_do'.
 */
router.post('/', (req: Request, res: Response) => {
  const validation = validateCreateTask(req.body);
  if (!validation.valid) {
    res.status(400).json({ success: false, error: validation.error });
    return;
  }

  const { title, description } = req.body as CreateTaskRequest;
  const now = new Date().toISOString();

  const task: Task = {
    id: uuidv4(),
    title: title.trim(),
    description: description?.trim() || '',
    status: 'to_do',
    createdAt: now,
    updatedAt: now,
  };

  createTask(task);

  res.status(201).json({
    success: true,
    data: task,
  });
});

/**
 * GET /api/tasks/:id
 * Get a single task by ID.
 */
router.get('/:id', (req: Request, res: Response) => {
  const task = getTaskById(req.params.id);
  if (!task) {
    res.status(404).json({ success: false, error: 'Task not found.' });
    return;
  }

  res.json({ success: true, data: task });
});

/**
 * PUT /api/tasks/:id/status
 * Update task status with domain validation and audit logging.
 *
 * Key behaviors:
 * - Validates status transition (to_do → pending → in_progress → done)
 * - Idempotent: updating to the same status returns 200 but creates no audit log
 * - Creates an immutable audit log entry on successful transition
 */
router.put('/:id/status', (req: Request, res: Response) => {
  const task = getTaskById(req.params.id);
  if (!task) {
    res.status(404).json({ success: false, error: 'Task not found.' });
    return;
  }

  const validation = validateStatusUpdate(req.body, task.status);
  if (!validation.valid) {
    res.status(400).json({ success: false, error: validation.error });
    return;
  }

  // Idempotent: same status → no changes, no audit log
  if (validation.idempotent) {
    res.json({
      success: true,
      data: task,
      message: 'Status unchanged (idempotent operation).',
    });
    return;
  }

  const { status, actor } = req.body as UpdateStatusRequest;
  const previousStatus = task.status;
  const now = new Date().toISOString();

  // Update task status
  task.status = status;
  task.updatedAt = now;
  updateTask(task);

  // Create immutable audit log
  const auditLog: AuditLog = {
    id: uuidv4(),
    taskId: task.id,
    taskTitle: task.title,
    actor,
    previousStatus,
    newStatus: status,
    timestamp: now,
  };
  addAuditLog(auditLog);

  res.json({
    success: true,
    data: task,
    auditLog,
  });
});

/**
 * DELETE /api/tasks/:id
 * Delete a task. Audit logs are preserved for historical reference.
 */
router.delete('/:id', (req: Request, res: Response) => {
  const task = getTaskById(req.params.id);
  if (!task) {
    res.status(404).json({ success: false, error: 'Task not found.' });
    return;
  }

  deleteTask(req.params.id);

  res.json({
    success: true,
    message: 'Task deleted. Audit logs are preserved.',
  });
});

/**
 * GET /api/tasks/:id/audit-logs
 * Get all audit logs for a task, ordered chronologically.
 * Works even if the task has been deleted (logs are immutable).
 */
router.get('/:id/audit-logs', (req: Request, res: Response) => {
  const logs = getAuditLogsByTaskId(req.params.id);

  res.json({
    success: true,
    data: logs,
    count: logs.length,
  });
});

/**
 * GET /api/actors
 * Get the predefined list of actors for the dropdown.
 */
router.get('/meta/actors', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: PREDEFINED_ACTORS,
  });
});

/**
 * GET /api/tasks/meta/status-flow
 * Get the valid status transitions for reference.
 */
router.get('/meta/status-flow', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: STATUS_TRANSITIONS,
  });
});

export default router;
