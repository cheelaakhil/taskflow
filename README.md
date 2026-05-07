# 🚀 TaskFlow — Team Task Manager

> A modern, full-stack team task management application with role-based access control, real-time collaboration, and comprehensive task tracking.

[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19+-blue)](https://react.dev/)
[![SQLite](https://img.shields.io/badge/Database-SQLite-003B57)](https://www.sqlite.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

---

## 📋 Table of Contents

- [Features](#-key-features)
- [Tech Stack](#%EF%B8%8F-tech-stack)
- [Getting Started](#-getting-started)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [Testing](#-testing)
- [Project Structure](#-project-structure)

---

## ✨ Key Features

### 🔐 Authentication & Security
- **JWT-based Authentication** — Secure token-based login with 7-day expiration
- **Password Security** — bcryptjs hashing with minimum 6-character validation
- **Role-Based Access Control** — Admin and Member roles with granular permissions
- **Session Management** — Persistent login with token verification

### 📊 Project Management
- **Create & Manage Projects** — Admin-only project creation with custom colors
- **Team Collaboration** — Add/remove team members per project
- **Project Visibility** — Members see only assigned projects
- **Project Status Tracking** — Track active, completed, and archived projects

### 📝 Task Management
- **Complete Task CRUD** — Create, read, update, delete tasks with full details
- **Task Assignment** — Assign tasks to team members with clear ownership
- **Status Tracking** — 4 status levels: To Do, In Progress, Review, Done
- **Priority Levels** — 4 priority levels: Low, Medium, High, Urgent
- **Due Date Management** — Set and track task deadlines with overdue alerts
- **Task Comments** — Collaborate with threaded task comments

### 📈 Dashboard & Analytics
- **Real-Time Dashboard** — Live statistics and task overview
- **Task Status Breakdown** — Visual breakdown by status
- **Priority Analysis** — Task distribution by priority
- **Overdue Alerts** — Automatic detection of overdue tasks
- **Personal Workload** — "My Tasks" count and quick overview
- **Project Metrics** — Task count and completion percentage per project

### 👥 Team Management
- **Member Management** — Add/remove team members from projects
- **Role Assignment** — Assign admin/member roles within projects
- **User Directory** — View all team members across the system
- **Project Membership** — Track member count per project

---

## ⚙️ Tech Stack

### Frontend
- **React 19** — Modern UI library with hooks
- **React Router v7** — Client-side routing
- **date-fns 4.1** — Date formatting and manipulation
- **CSS3** — Modern styling with custom components

### Backend
- **Node.js 18+** — JavaScript runtime
- **Express 5.2** — Web framework with middleware
- **SQLite 3** (better-sqlite3) — Lightweight, serverless database
- **JWT 9.0** — Token-based authentication
- **bcryptjs 3.0** — Password hashing
- **UUID 14.0** — Unique identifier generation
- **CORS** — Cross-origin resource sharing

### Development Tools
- **nodemon 3.1** — Auto-reload on file changes
- **concurrently 9.2** — Run multiple processes simultaneously
- **react-scripts 5.0** — Create React App build tools

### Database
- **SQLite** with WAL mode for better performance
- **7 Tables** with proper schema and relationships
- **Foreign Key Constraints** for data integrity

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** ≥ 18.0.0
- **npm** ≥ 9.0.0
- **Git** (for cloning and deployment)

### Local Development

#### 1. Clone the Repository
```bash
git clone https://github.com/YOUR-USERNAME/taskflow.git
cd taskflow
```

#### 2. Install Dependencies
```bash
npm run install:all
```
This installs both server and client dependencies.

#### 3. Start Development Server
```bash
npm run dev
```

The application will start on:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/api/health

### Demo Accounts

#### Admin Account
```
Email: admin@example.com
Password: admin123
Role: Admin (can create projects, manage all users)
```

#### Member Account
```
Email: john@example.com
Password: password123
Role: Member (can view assigned projects and tasks)
```

> 💡 **Tip:** You can create new accounts by signing up with any email address.

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Sign Up
```http
POST /auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "member"
}

Response: { token, user: { id, name, email, role } }
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: { token, user: { id, name, email, role } }
```

#### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>

Response: { user: { id, name, email, role, avatar } }
```

### Project Endpoints

#### List Projects
```http
GET /projects
Authorization: Bearer <token>

Response: [ { id, name, description, owner_id, task_count, member_count, my_role } ]
```

#### Create Project (Admin Only)
```http
POST /projects
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Website Redesign",
  "description": "Complete redesign of company website",
  "color": "#FF6B6B"
}

Response: { id, name, owner_id, created_at }
```

#### Get Project Details
```http
GET /projects/:projectId
Authorization: Bearer <token>

Response: { id, name, members: [] }
```

#### Add Project Member (Admin Only)
```http
POST /projects/:projectId/members
Authorization: Bearer <token>
Content-Type: application/json

{
  "user_id": "uuid",
  "role": "member"
}

Response: { message: "Member added" }
```

### Task Endpoints

#### List Tasks
```http
GET /tasks
Authorization: Bearer <token>

Response: [ { id, title, status, priority, assignee_name, project_name } ]
```

#### Create Task
```http
POST /tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Design homepage mockup",
  "description": "Create mockups for new design",
  "status": "todo",
  "priority": "high",
  "project_id": "uuid",
  "assignee_id": "uuid",
  "due_date": "2026-05-14"
}

Response: { id, title, status, priority, assignee_name }
```

#### Update Task
```http
PATCH /tasks/:taskId
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "in_progress",
  "priority": "high"
}

Response: { id, title, status, priority, updated_at }
```

#### Dashboard Stats
```http
GET /tasks/stats
Authorization: Bearer <token>

Response: { total, byStatus: [], byPriority: [], overdue, myTasks }
```

---

## 🌐 Deployment

### Deploy to Railway

#### Step 1: Create Railway Account & Project
1. Go to [Railway.app](https://railway.app)
2. Sign up with GitHub
3. Create a new project

#### Step 2: Connect GitHub Repository
1. Click "Deploy from GitHub"
2. Select your TaskFlow repository
3. Grant Railway access to your repo

#### Step 3: Configure Environment Variables
In Railway dashboard, add:
```env
JWT_SECRET=your-super-secret-key-here
NODE_ENV=production
```

#### Step 4: Deploy
Railway will automatically:
1. Install dependencies
2. Build the React frontend
3. Start the Node.js server
4. Create database

#### Step 5: Get Live URL
Your app will be live at:
```
https://taskflow-[random].railway.app
```

### Environment Variables

Create a `.env` file in the root (local development only):
```env
JWT_SECRET=your-secret-key
NODE_ENV=development
PORT=5000
DB_DIR=./data
```

> ⚠️ **Security:** Never commit `.env` to git. Railway handles secrets securely.

---

## 🧪 Testing

### Run Tests
```bash
# Comprehensive API testing (see TEST_RESULTS.md)
npm run test
```

### Test Coverage
- ✅ Authentication (signup, login, JWT validation)
- ✅ Role-Based Access Control
- ✅ Project Management
- ✅ Task Management
- ✅ Dashboard Statistics
- ✅ Database Integrity
- ✅ Error Handling

See [TEST_RESULTS.md](./TEST_RESULTS.md) for detailed test results.

---

## 📁 Project Structure

```
taskflow/
├── server/
│   ├── index.js              # Express server entry point
│   ├── db.js                 # SQLite database setup & schema
│   ├── middleware.js         # Authentication & RBAC middleware
│   ├── routes/
│   │   ├── auth.js           # Authentication endpoints
│   │   ├── projects.js       # Project management endpoints
│   │   └── tasks.js          # Task management endpoints
│   └── seed.js               # Demo data seeding
├── client/
│   ├── public/
│   │   └── index.html        # React root HTML
│   └── src/
│       ├── App.js            # Main React component
│       ├── index.js          # React entry point
│       ├── api.js            # API client
│       ├── components/       # Reusable components
│       ├── pages/            # Page components
│       ├── context/          # React context
│       └── hooks/            # Custom hooks
├── package.json              # Server dependencies
├── README.md                 # This file
├── TEST_RESULTS.md          # Test execution report
└── ASSIGNMENT_VALIDATION.md # Requirements validation

```

---

## 🔒 Security Features

- **Password Hashing** — bcryptjs with salt rounds
- **JWT Tokens** — Secure token-based authentication
- **CORS Protection** — Restricted cross-origin requests
- **SQL Injection Prevention** — Parameterized queries
- **Foreign Key Constraints** — Data integrity
- **Role-Based Access** — Middleware-enforced permissions
- **Email Validation** — Unique email constraint
- **Input Sanitization** — Trim and validate all inputs

---

## 📊 Database Schema

### Users Table
- `id` (UUID) — Primary key
- `name` (TEXT) — User name
- `email` (TEXT UNIQUE) — Email address
- `password` (TEXT) — Hashed password
- `role` (TEXT) — "admin" or "member"
- `avatar` (TEXT) — Profile picture URL
- `created_at` (TEXT) — Creation timestamp

### Projects Table
- `id` (UUID) — Primary key
- `name` (TEXT) — Project name
- `description` (TEXT) — Project description
- `owner_id` (UUID FK) — Project owner
- `status` (TEXT) — "active", "completed", or "archived"
- `color` (TEXT) — Hex color code

### Tasks Table
- `id` (UUID) — Primary key
- `title` (TEXT) — Task title
- `description` (TEXT) — Task details
- `status` (TEXT) — "todo", "in_progress", "review", "done"
- `priority` (TEXT) — "low", "medium", "high", "urgent"
- `project_id` (UUID FK) — Associated project
- `assignee_id` (UUID FK) — Assigned user
- `reporter_id` (UUID FK) — Task creator
- `due_date` (TEXT) — Due date
- `created_at`, `updated_at` — Timestamps

---

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 📞 Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing documentation
- Review TEST_RESULTS.md for troubleshooting

---

## 🙌 Acknowledgments

- Built with modern web technologies
- Inspired by popular project management tools
- Developed for team collaboration

---

**Last Updated:** May 7, 2026  
**Version:** 1.0.0  
**Status:** ✅ Production Ready

Happy Task Managing! 🚀

| Email | Password | Role |
|---|---|---|
| admin@demo.com | demo123 | Admin |
| member@demo.com | demo123 | Member |

## API Endpoints

### Auth
- `POST /api/auth/signup` — Register
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Current user
- `GET /api/auth/users` — All users (for assignment)

### Projects
- `GET /api/projects` — List projects
- `POST /api/projects` — Create project (Admin)
- `GET /api/projects/:id` — Project detail + members
- `PATCH /api/projects/:id` — Update project
- `DELETE /api/projects/:id` — Delete project (Admin)
- `POST /api/projects/:id/members` — Add member
- `DELETE /api/projects/:id/members/:userId` — Remove member

### Tasks
- `GET /api/tasks` — All tasks (admin) or member's project tasks
- `GET /api/tasks/my` — Tasks assigned to me
- `GET /api/tasks/overdue` — Overdue tasks
- `GET /api/tasks/stats` — Dashboard statistics
- `GET /api/tasks/project/:id` — Tasks for a project
- `POST /api/tasks` — Create task
- `GET /api/tasks/:id` — Task detail + comments
- `PATCH /api/tasks/:id` — Update task
- `DELETE /api/tasks/:id` — Delete task
- `POST /api/tasks/:id/comments` — Add comment

## Deploying to Railway

1. Push code to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select your repo
4. Add environment variable: `JWT_SECRET=your-strong-secret-here`
5. Railway auto-detects Node.js and builds the React frontend
6. After deploy, run the seed script via Railway shell: `node server/seed.js`

## Environment Variables

| Variable | Default | Required |
|---|---|---|
| `PORT` | 5000 | No (Railway sets this) |
| `JWT_SECRET` | `taskflow-secret-key-change-in-prod` | **Yes** (change in prod) |
| `DB_DIR` | `./data` | No |

## Project Structure

```
taskflow/
├── server/
│   ├── index.js          # Express app entry
│   ├── db.js             # SQLite setup & schema
│   ├── middleware.js      # Auth middleware
│   ├── seed.js           # Demo data seeder
│   └── routes/
│       ├── auth.js
│       ├── projects.js
│       └── tasks.js
├── client/
│   └── src/
│       ├── App.js
│       ├── api.js
│       ├── context/AuthContext.js
│       ├── components/
│       │   ├── Layout.js
│       │   ├── TaskModal.js
│       │   └── TaskDetailModal.js
│       └── pages/
│           ├── LoginPage.js
│           ├── DashboardPage.js
│           ├── ProjectsPage.js
│           ├── ProjectDetailPage.js
│           └── TasksPage.js
├── railway.toml
├── nixpacks.toml
└── package.json
```
