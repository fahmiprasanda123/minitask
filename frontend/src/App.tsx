import { useState, useEffect, useCallback } from 'react';
import type { Task, TaskStatus } from './types';
import { fetchTasks, createTask, updateTaskStatus, deleteTask } from './api';
import { TaskForm } from './components/TaskForm';
import { TaskCard } from './components/TaskCard';
import { AuditLogModal } from './components/AuditLogModal';
import './App.css';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const [auditLogTaskId, setAuditLogTaskId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all');

  // Load tasks on mount
  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const result = await fetchTasks();
      if (result.success && result.data) {
        setTasks(result.data);
      } else {
        setError(result.error || 'Failed to load tasks.');
      }
    } catch {
      setError('Failed to connect to server. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Create a new task
  const handleCreateTask = async (title: string, description: string) => {
    setIsCreating(true);
    const result = await createTask(title, description);
    setIsCreating(false);

    if (!result.success) {
      throw new Error(result.error || 'Failed to create task.');
    }

    await loadTasks();
  };

  // Update task status
  const handleUpdateStatus = async (
    taskId: string,
    newStatus: string,
    actor: string
  ) => {
    const result = await updateTaskStatus(taskId, newStatus as TaskStatus, actor);

    if (!result.success) {
      throw new Error(result.error || 'Failed to update status.');
    }

    await loadTasks();
  };

  // Delete a task
  const handleDeleteTask = async (taskId: string) => {
    const result = await deleteTask(taskId);

    if (!result.success) {
      throw new Error(result.error || 'Failed to delete task.');
    }

    await loadTasks();
  };

  // Get the task title for the audit log modal
  const auditLogTask = tasks.find((t) => t.id === auditLogTaskId);

  // Filter tasks
  const filteredTasks =
    filterStatus === 'all'
      ? tasks
      : tasks.filter((t) => t.status === filterStatus);

  // Count tasks by status
  const statusCounts = {
    all: tasks.length,
    to_do: tasks.filter((t) => t.status === 'to_do').length,
    pending: tasks.filter((t) => t.status === 'pending').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__content">
          <h1 className="app-header__title">
            <span className="app-header__icon">📋</span>
            Mini Task Manager
          </h1>
          <p className="app-header__subtitle">
            Manage tasks with full audit trail
          </p>
        </div>
      </header>

      <main className="app-main">
        <div className="app-layout">
          {/* Sidebar - Create Form */}
          <aside className="app-sidebar">
            <TaskForm onSubmit={handleCreateTask} isLoading={isCreating} />
          </aside>

          {/* Main Content - Task List */}
          <section className="app-content">
            {/* Status Filter */}
            <div className="filter-bar">
              <h2 className="filter-bar__title">Tasks</h2>
              <div className="filter-bar__tabs">
                {(
                  ['all', 'to_do', 'pending', 'in_progress', 'done'] as const
                ).map((status) => (
                  <button
                    key={status}
                    className={`filter-tab ${filterStatus === status ? 'filter-tab--active' : ''}`}
                    onClick={() => setFilterStatus(status)}
                    id={`filter-${status}`}
                  >
                    {status === 'all'
                      ? 'All'
                      : status === 'to_do'
                        ? 'To Do'
                        : status === 'pending'
                          ? 'Pending'
                          : status === 'in_progress'
                            ? 'In Progress'
                            : 'Done'}
                    <span className="filter-tab__count">
                      {statusCounts[status]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="error-banner" id="error-banner">
                <span>⚠️ {error}</span>
                <button className="btn btn-ghost" onClick={loadTasks}>
                  Retry
                </button>
              </div>
            )}

            {/* Loading */}
            {isLoading && tasks.length === 0 && (
              <div className="loading-state">
                <div className="spinner" />
                <p>Loading tasks...</p>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && tasks.length === 0 && !error && (
              <div className="empty-state" id="empty-state">
                <div className="empty-state__icon">📝</div>
                <h3>No tasks yet</h3>
                <p>Create your first task to get started!</p>
              </div>
            )}

            {/* No results for filter */}
            {!isLoading && tasks.length > 0 && filteredTasks.length === 0 && (
              <div className="empty-state">
                <div className="empty-state__icon">🔍</div>
                <h3>No matching tasks</h3>
                <p>No tasks with this status.</p>
              </div>
            )}

            {/* Task List */}
            <div className="task-list">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onUpdateStatus={handleUpdateStatus}
                  onDelete={handleDeleteTask}
                  onViewAuditLog={setAuditLogTaskId}
                />
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Audit Log Modal */}
      <AuditLogModal
        taskId={auditLogTaskId}
        taskTitle={auditLogTask?.title}
        onClose={() => setAuditLogTaskId(null)}
      />
    </div>
  );
}

export default App;
