import * as fs from 'fs';
import * as path from 'path';
import { Task, AuditLog } from './types';

/**
 * In-memory data store with JSON file persistence.
 *
 * Design decisions:
 * - Data is held in memory for fast access
 * - Changes are persisted to a JSON file after each mutation
 * - Atomic writes (write to temp file → rename) prevent data corruption
 * - Audit logs are stored separately and are NEVER modified or deleted
 */

const DATA_FILE = path.join(__dirname, '..', 'data', 'data.json');

interface StoreData {
  tasks: Record<string, Task>;
  auditLogs: AuditLog[];
}

let store: StoreData = {
  tasks: {},
  auditLogs: [],
};

/**
 * Ensure the data directory exists.
 */
function ensureDataDir(): void {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Load data from the JSON file on startup.
 * If the file doesn't exist, starts with empty data.
 */
export function loadFromFile(): void {
  try {
    ensureDataDir();
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as StoreData;
      store = {
        tasks: parsed.tasks || {},
        auditLogs: parsed.auditLogs || [],
      };
      console.log(
        `[Store] Loaded ${Object.keys(store.tasks).length} tasks and ${store.auditLogs.length} audit logs from file.`
      );
    } else {
      console.log('[Store] No existing data file found. Starting fresh.');
    }
  } catch (error) {
    console.error('[Store] Error loading data file, starting fresh:', error);
    store = { tasks: {}, auditLogs: [] };
  }
}

/**
 * Persist current data to the JSON file.
 * Uses atomic write (temp file → rename) to prevent corruption.
 */
function saveToFile(): void {
  try {
    ensureDataDir();
    const tempFile = DATA_FILE + '.tmp';
    const data = JSON.stringify(store, null, 2);
    fs.writeFileSync(tempFile, data, 'utf-8');
    fs.renameSync(tempFile, DATA_FILE);
  } catch (error) {
    console.error('[Store] Error saving data file:', error);
  }
}

// ─── Task Operations ────────────────────────────────────────────────

export function getAllTasks(): Task[] {
  return Object.values(store.tasks).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getTaskById(id: string): Task | undefined {
  return store.tasks[id];
}

export function createTask(task: Task): Task {
  store.tasks[task.id] = task;
  saveToFile();
  return task;
}

export function updateTask(task: Task): Task {
  store.tasks[task.id] = task;
  saveToFile();
  return task;
}

export function deleteTask(id: string): boolean {
  if (!store.tasks[id]) return false;
  delete store.tasks[id];
  saveToFile();
  return true;
  // NOTE: Audit logs are intentionally NOT deleted.
  // This preserves the historical record of what happened to this task.
}

// ─── Audit Log Operations ───────────────────────────────────────────

/**
 * Add an audit log entry. This is the ONLY way to create audit logs.
 * There is no update or delete operation — audit logs are immutable.
 */
export function addAuditLog(log: AuditLog): AuditLog {
  store.auditLogs.push(log);
  saveToFile();
  return log;
}

/**
 * Get all audit logs for a specific task, ordered chronologically.
 */
export function getAuditLogsByTaskId(taskId: string): AuditLog[] {
  return store.auditLogs
    .filter((log) => log.taskId === taskId)
    .sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
}
