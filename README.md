# Mini Task Manager

A full-stack Mini Task Manager application with complete audit logging for tracking task status changes.

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Storage**: In-memory with JSON file persistence

---

## How to Run

### Prerequisites
- Node.js v18+ and npm

### Backend

```bash
cd backend
npm install
npm run dev
```
Backend runs on **http://localhost:3001**

### Frontend

```bash
cd frontend
npm install
npm run dev
```
Frontend runs on **http://localhost:5173**

> **Note**: Start the backend first, then the frontend.

---

## Architecture

```
┌─────────────────────┐        ┌─────────────────────┐
│   Frontend (Vite)   │  HTTP  │  Backend (Express)   │
│   React + TS        │◄──────►│  Node.js + TS        │
│   Port 5173         │        │  Port 3001           │
└─────────────────────┘        └──────────┬──────────┘
                                          │
                                  ┌───────▼───────┐
                                  │  JSON File    │
                                  │  Persistence  │
                                  │  (data.json)  │
                                  └───────────────┘
```

### Backend Structure
```
backend/
├── src/
│   ├── index.ts          # Express server entry point
│   ├── types.ts          # Core type definitions
│   ├── store.ts          # In-memory store + JSON persistence
│   ├── validators.ts     # Domain validation logic
│   └── routes/
│       └── tasks.ts      # REST API endpoints
├── data/
│   └── data.json         # Persisted data (auto-generated)
├── package.json
└── tsconfig.json
```

### Frontend Structure
```
frontend/
├── src/
│   ├── main.tsx          # Entry point
│   ├── App.tsx           # Main application component
│   ├── App.css           # Application styles
│   ├── index.css         # Global styles
│   ├── types.ts          # Type definitions
│   ├── api.ts            # API client
│   └── components/
│       ├── TaskForm.tsx       # Create task form
│       ├── TaskCard.tsx       # Task card with actions
│       ├── StatusBadge.tsx    # Color-coded status badge
│       └── AuditLogModal.tsx  # Audit log modal
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### API Endpoints

| Method | Endpoint                  | Description                     |
|--------|---------------------------|---------------------------------|
| GET    | `/api/tasks`              | List all tasks                  |
| POST   | `/api/tasks`              | Create a new task               |
| GET    | `/api/tasks/:id`          | Get single task                 |
| PUT    | `/api/tasks/:id/status`   | Update task status              |
| DELETE | `/api/tasks/:id`          | Delete task                     |
| GET    | `/api/tasks/:id/audit-logs` | Get audit logs for a task     |
| GET    | `/api/health`             | Health check                    |

### Status Flow

```
to_do → pending → in_progress → done
```

Only forward transitions are allowed. The backend enforces this strictly.

---

## Assumptions

1. **Single instance deployment**: The application is designed for a single server. No multi-instance or distributed data management is needed.
2. **Actor selection via dropdown**: Since there's no auth system, actors (users) are selected from a predefined hardcoded list: `john.doe`, `jane.smith`, `admin`, `manager`.
3. **Sequential status flow**: Status can only move forward in the defined order (`to_do → pending → in_progress → done`). Backward transitions are not allowed.
4. **Audit log preservation**: When a task is deleted, its audit logs are preserved. This ensures historical data is never lost.
5. **Small dataset**: Data is stored in-memory and persisted to JSON. This is suitable for an internal tool managing a small number of tasks (hundreds, not millions).

---

## Trade-offs

| Decision | Advantage | Disadvantage |
|----------|-----------|--------------|
| **JSON file persistence** | Zero setup, portable, easy to debug | Not suitable for concurrent writes or large datasets |
| **In-memory store** | Extremely fast reads | Data lost if process crashes before file write |
| **Atomic file writes (temp + rename)** | Prevents corruption from partial writes | Slightly more complex than simple `writeFile` |
| **No authentication** | Simpler architecture, faster to build | Anyone can perform any action |
| **Strict forward-only status flow** | Prevents inconsistent state | Cannot revert a mistaken status change |
| **Audit logs preserved on task delete** | Complete historical trail | Storage grows indefinitely |
| **Backend-only validation** | Single source of truth | Frontend shows error after failed request (mitigated by showing only valid next status) |

---

## If Given More Time

1. **Database integration**: Replace JSON file with PostgreSQL or SQLite for ACID transactions and concurrent access.
2. **Unit & integration tests**: Add Jest/Vitest tests for validators, store, and API routes.
3. **Undo/revert mechanism**: Allow authorized users to revert status changes with full audit trail.
4. **Real-time updates**: Add WebSocket support so multiple users see changes instantly.
5. **Search & filter**: Add text search across task titles and descriptions.
6. **Pagination**: For large task lists, implement cursor-based pagination.
7. **Rate limiting**: Prevent abuse of the API.
8. **Input sanitization**: More robust XSS prevention beyond React's built-in escaping.

---

## Q&A

### Bagaimana kamu memastikan audit log tidak ter-modifikasi?

Audit log immutability dijamin melalui beberapa layer:

1. **No API endpoint for modification**: Tidak ada endpoint `PUT` atau `DELETE` untuk audit logs. Hanya ada `GET` untuk membaca dan internal `addAuditLog()` yang dipanggil saat status berubah.
2. **Store layer enforcement**: Fungsi `addAuditLog()` di `store.ts` adalah satu-satunya cara membuat audit log. Tidak ada fungsi `updateAuditLog()` atau `deleteAuditLog()`.
3. **Separation of concerns**: Audit log creation hanya terjadi di dalam handler `PUT /tasks/:id/status`, tidak bisa di-trigger dari tempat lain.
4. **Task deletion doesn't cascade**: Menghapus task TIDAK menghapus audit log-nya. Log tetap ada untuk referensi historis.

**Jika ini production system**, saya akan menambahkan:
- Database-level constraints (append-only table)
- Checksum/hash chain untuk mendeteksi tampering
- Write-ahead logging untuk crash recovery

### Bagian mana yang paling berisiko jika digunakan oleh banyak user?

1. **Data persistence (paling kritis)**: JSON file + in-memory store tidak aman untuk concurrent writes. Dua user yang update bersamaan bisa menyebabkan race condition. **Solusi**: Gunakan database dengan proper locking (PostgreSQL, SQLite WAL mode).
2. **No authentication**: Siapapun bisa melakukan apapun. Satu user jahat bisa menghapus semua task. **Solusi**: Implement JWT/session auth.
3. **Memory growth**: Audit logs terus bertambah tanpa batas. **Solusi**: Implement archival/pagination strategy.
4. **Single process**: Server crash = downtime. **Solusi**: Process manager (PM2), container orchestration, health checks.

### Jika task ini berkembang menjadi sistem besar, bagian mana yang akan kamu refactor terlebih dahulu dan kenapa?

1. **Storage layer** (prioritas tertinggi): Migrasi dari JSON file ke database adalah langkah pertama yang paling kritis. Ini memungkinkan concurrent access, ACID transactions, dan query yang efisien. Saya akan abstraksi store interface agar mudah di-swap.
2. **Authentication & authorization**: Menambahkan auth system dengan role-based access control (RBAC). Admin bisa delete, regular user hanya bisa update status task-nya sendiri.
3. **API structure**: Memisahkan audit log routes ke file terpisah, menambahkan middleware validation, rate limiting, dan proper error handling dengan error codes.
4. **Frontend state management**: Jika UI semakin kompleks, React Context atau library seperti Zustand/TanStack Query untuk server state management.
5. **Testing**: Menambahkan unit tests, integration tests, dan e2e tests sebelum menambah fitur baru.

### Penggunaan AI

Seluruh kode di-generate dengan bantuan AI (Antigravity AI coding assistant). Saya memvalidasinya dengan cara:
1. **Code review manual**: Membaca dan memahami setiap file yang di-generate
2. **Testing fungsional**: Menjalankan aplikasi dan menguji semua fitur (create, update status, delete, audit log)
3. **Edge case testing**: Menguji invalid status transitions, idempotent updates, dan error handling
4. **Architecture review**: Memastikan struktur kode konsisten, separation of concerns terjaga, dan design decisions masuk akal
