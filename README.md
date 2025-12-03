# TaskFlow - Task Tracking Application

A complete task tracking application that allows users to manage tasks through different stages of completion.

## Features

- **Create Tasks**: Add new tasks with title and description
- **Task Queue**: View all tasks in an organized queue
- **Claim Tasks**: Assign yourself to tasks
- **Task Stages**: Move tasks through different stages:
  - To Do
  - In Progress
  - Done
- **Archive Tasks**: Remove tasks from active view
- **Task History**: Track all changes made to tasks
- **User Interface**: Clean, modern web interface for all operations

## Technology Stack

- **Backend**: Node.js with Express
- **Frontend**: React
- **Database**: SQLite with better-sqlite3
- **Containerization**: Docker & Docker Compose

## Project Structure

```
task-flow/
├── backend/              # Express API server
│   ├── server.js        # Main server file
│   ├── init-db.js       # Database initialization
│   ├── package.json     # Backend dependencies
│   └── Dockerfile       # Backend container config
├── frontend/            # React application
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── App.js       # Main app component
│   │   └── index.js     # Entry point
│   ├── public/          # Static files
│   ├── package.json     # Frontend dependencies
│   └── Dockerfile       # Frontend container config
└── docker-compose.yml   # Multi-container orchestration
```

## Getting Started

### Prerequisites

- Docker
- Docker Compose

### Quick Start

1. Clone the repository:
   ```bash
   cd /projects/sandbox/task-flow
   ```

2. Start the application:
   ```bash
   docker-compose up -d
   ```

3. Access the application:
   - Frontend: http://localhost
   - Backend API: http://localhost:3001/api

### Manual Setup (Without Docker)

#### Backend

```bash
cd backend
npm install
npm run init-db
npm start
```

Backend will run on port 3001.

#### Frontend

```bash
cd frontend
npm install
npm start
```

Frontend will run on port 3000.

## API Endpoints

### Tasks

- `GET /api/tasks` - Get all tasks
  - Query params: `status`, `includeArchived`
- `GET /api/tasks/:id` - Get a single task
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update task details
- `PATCH /api/tasks/:id/status` - Update task status
- `PATCH /api/tasks/:id/claim` - Claim a task
- `PATCH /api/tasks/:id/archive` - Archive a task
- `PATCH /api/tasks/:id/unarchive` - Unarchive a task
- `DELETE /api/tasks/:id` - Delete a task

### Task History

- `GET /api/tasks/:id/history` - Get task history

### Health

- `GET /api/health` - Health check endpoint

## Usage

### Creating a Task

1. Click the "+ New Task" button
2. Enter a title (required) and description (optional)
3. Click "Create Task"

### Claiming a Task

1. Click on a task card or select it from the list
2. Click the "Claim Task" button
3. The task will be assigned to the current user

### Moving Tasks Through Stages

1. Click on a task
2. Use the action buttons to move the task:
   - "Start" - Moves to In Progress
   - "Complete" - Moves to Done
   - "Move to To Do" - Returns to To Do

### Archiving Tasks

1. Select a task
2. Click "Archive Task"
3. View archived tasks by selecting "Archived" in the filter

### Viewing Task History

1. Click on a task to open the details panel
2. Scroll down to the "History" section
3. All changes to the task are displayed chronologically

## Data Persistence

Task data is stored in an SQLite database (`taskflow.db`) in the backend container. The database is persisted using Docker volumes, ensuring data survives container restarts.

## Development

### Backend Development

```bash
cd backend
npm install
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development

```bash
cd frontend
npm install
npm start  # Starts development server with hot reload
```

## Stopping the Application

```bash
docker-compose down
```

To remove all data:
```bash
docker-compose down -v
```

## Architecture

### Backend

The backend is a RESTful API built with Express.js that:
- Manages task CRUD operations
- Tracks task state changes
- Maintains task history
- Uses SQLite for data persistence

### Frontend

The frontend is a React single-page application that:
- Provides an intuitive UI for task management
- Organizes tasks into visual columns by status
- Displays task details and history
- Communicates with the backend API

### Database Schema

**tasks**
- `id` - Unique task identifier
- `title` - Task title
- `description` - Task description
- `status` - Current status (todo, in-progress, done)
- `assignee` - User assigned to the task
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp
- `archived` - Archive status (0 or 1)

**task_history**
- `id` - History entry ID
- `task_id` - Reference to task
- `action` - Type of action performed
- `old_value` - Previous value
- `new_value` - New value
- `user` - User who performed the action
- `timestamp` - When the action occurred
