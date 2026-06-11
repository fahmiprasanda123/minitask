import type { Task, AuditLog, ApiResponse, TaskStatus } from './types';

const API_BASE = '/api';

/**
 * API client for the Mini Task Manager backend.
 * All functions handle errors consistently and return typed responses.
 */

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE}${url}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });

    const data: ApiResponse<T> = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || `Request failed with status ${response.status}`,
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error. Is the backend running?',
    };
  }
}

// ─── Task API ───────────────────────────────────────────────────────

export async function fetchTasks(): Promise<ApiResponse<Task[]>> {
  return request<Task[]>('/tasks');
}

export async function fetchTask(id: string): Promise<ApiResponse<Task>> {
  return request<Task>(`/tasks/${id}`);
}

export async function createTask(
  title: string,
  description?: string
): Promise<ApiResponse<Task>> {
  return request<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify({ title, description }),
  });
}

export async function updateTaskStatus(
  id: string,
  status: TaskStatus,
  actor: string
): Promise<ApiResponse<Task>> {
  return request<Task>(`/tasks/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status, actor }),
  });
}

export async function deleteTask(id: string): Promise<ApiResponse<null>> {
  return request<null>(`/tasks/${id}`, {
    method: 'DELETE',
  });
}

// ─── Audit Log API ──────────────────────────────────────────────────

export async function fetchAuditLogs(
  taskId: string
): Promise<ApiResponse<AuditLog[]>> {
  return request<AuditLog[]>(`/tasks/${taskId}/audit-logs`);
}
