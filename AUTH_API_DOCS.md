# Authentication API Documentation

Complete guide to implementing and using TaskFlow's JWT-based authentication system for signup, login, token management, and accessing protected routes.

## Overview

TaskFlow uses **JWT (JSON Web Tokens)** for stateless authentication combined with **bcrypt** password hashing. All authentication endpoints return a token that must be included in subsequent requests to access protected routes.

- **Token Expiration:** 7 days
- **Password Requirements:** Minimum 6 characters
- **Token Format:** Bearer token in Authorization header
- **Supported Roles:** `admin`, `member`

---

## Authentication Endpoints

### 1. Signup (Register)

Create a new user account with email, password, and optional role selection.

**Endpoint:**
```
POST /api/auth/signup
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "member"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | Yes | User's full name |
| `email` | string | Yes | Must be unique; automatically lowercased & trimmed |
| `password` | string | Yes | Minimum 6 characters; hashed with bcrypt |
| `role` | string | No | Default: `"member"`; accepts `"admin"` or `"member"` |

**Success Response (201 Created):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "member"
  }
}
```

**Error Responses:**

| Status | Error | Cause |
|--------|-------|-------|
| 400 | `Name, email, and password are required` | Missing required field |
| 400 | `Password must be at least 6 characters` | Password too short |
| 409 | `Email already registered` | Email exists in database |
| 500 | `Server error message` | Database or hashing error |

**Example Usage (cURL):**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePassword123",
    "role": "member"
  }'
```

**Example Usage (JavaScript/Fetch):**
```javascript
const response = await fetch('/api/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'securePassword123',
    role: 'member'
  })
});

const { token, user } = await response.json();
// Store token in localStorage or sessionStorage
localStorage.setItem('authToken', token);
```

---

### 2. Login

Authenticate an existing user and receive a new JWT token.

**Endpoint:**
```
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `email` | string | Yes | Automatically lowercased & trimmed for comparison |
| `password` | string | Yes | Compared against bcrypt hash in database |

**Success Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "member"
  }
}
```

**Error Responses:**

| Status | Error | Cause |
|--------|-------|-------|
| 400 | `Email and password are required` | Missing email or password |
| 401 | `Invalid credentials` | User not found or password incorrect |
| 500 | `Server error message` | Database or comparison error |

**Example Usage (cURL):**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securePassword123"
  }'
```

**Example Usage (JavaScript/Fetch):**
```javascript
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'john@example.com',
    password: 'securePassword123'
  })
});

if (response.ok) {
  const { token, user } = await response.json();
  localStorage.setItem('authToken', token);
  // Redirect to dashboard
  window.location.href = '/dashboard';
} else {
  const { error } = await response.json();
  console.error('Login failed:', error);
}
```

---

## JWT Token Usage

### Token Structure

JWT tokens consist of three parts separated by dots:
```
header.payload.signature
```

**Decoded Payload Example:**
```json
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "iat": 1704067200,
  "exp": 1704672000
}
```

- `userId`: The unique identifier of the authenticated user
- `iat`: Issued at (timestamp)
- `exp`: Expiration time (7 days from issue)

### Sending the Token

Include the JWT in the `Authorization` header with the `Bearer` scheme:

```
Authorization: Bearer <your_jwt_token_here>
```

**Example Header:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJpYXQiOjE3MDQwNjcyMDAsImV4cCI6MTcwNDY3MjAwMH0.abcdef123456...
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer your_jwt_token_here"
```

**JavaScript Fetch Example:**
```javascript
const token = localStorage.getItem('authToken');

fetch('/api/auth/me', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
  .then(res => res.json())
  .then(data => console.log(data))
  .catch(err => console.error(err));
```

### Token Refresh

Currently, TaskFlow does not implement token refresh. When tokens expire after 7 days, users must log in again to receive a new token.

**Recommended:** Implement refresh token rotation on the backend for production systems.

---

## Protected Routes

Protected routes require a valid JWT token in the `Authorization` header. Without a token or with an invalid token, the server responds with a 401 Unauthorized error.

### Common Error Responses for Protected Routes

| Status | Error | Cause |
|--------|-------|-------|
| 401 | `No token provided` | Missing Authorization header or Bearer prefix |
| 401 | `Invalid token` | Token signature invalid, tampered, or malformed |
| 401 | `User not found` | User ID from token doesn't exist in database |

### Get Current User

Verify the token and retrieve the authenticated user's profile.

**Endpoint:**
```
GET /api/auth/me
```

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Success Response (200 OK):**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "member",
    "avatar": null
  }
}
```

**Example Usage:**
```javascript
async function getCurrentUser() {
  const token = localStorage.getItem('authToken');
  
  const response = await fetch('/api/auth/me', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (response.ok) {
    const { user } = await response.json();
    console.log('Logged in as:', user.name);
    return user;
  } else if (response.status === 401) {
    // Token expired or invalid; redirect to login
    localStorage.removeItem('authToken');
    window.location.href = '/login';
  }
}
```

### Get All Users (Admin & Assignment)

Retrieve all users for task assignment and project management. Available to all authenticated users.

**Endpoint:**
```
GET /api/auth/users
```

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Success Response (200 OK):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "member"
  },
  {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
]
```

**Example Usage:**
```javascript
async function getAllUsers() {
  const token = localStorage.getItem('authToken');
  
  const response = await fetch('/api/auth/users', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const users = await response.json();
  
  // Populate dropdown or list for task assignment
  const assigneeSelect = document.getElementById('assignee');
  users.forEach(user => {
    const option = document.createElement('option');
    option.value = user.id;
    option.textContent = user.name;
    assigneeSelect.appendChild(option);
  });
}
```

---

## Authorization Rules

### Role-Based Access Control

TaskFlow implements two roles with different permissions:

#### Admin
- View and manage all projects
- Create new projects
- Delete any project
- Add/remove members from any project
- View all tasks across projects
- Manage any task

#### Member
- View only projects they are members of
- Cannot create projects
- Cannot delete projects
- See and manage only tasks in their projects
- Cannot perform admin operations

### Route Protection Middleware

**Authenticate Middleware** — Validates token and populates `req.user`:
```javascript
const authenticate = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }
  const token = auth.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.prepare('SELECT id, name, email, role, avatar FROM users WHERE id = ?').get(decoded.userId);
    if (!user) return res.status(401).json({ error: 'User not found' });
    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};
```

**Admin Middleware** — Ensures user has admin role:
```javascript
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};
```

**Project Access Middleware** — Validates membership:
```javascript
const requireProjectAccess = (req, res, next) => {
  const projectId = req.params.projectId || req.body.project_id;
  if (!projectId) return next();

  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  if (req.user.role === 'admin') {
    req.project = project;
    return next();
  }

  const member = db.prepare(
    'SELECT * FROM project_members WHERE project_id = ? AND user_id = ?'
  ).get(projectId, req.user.id);

  if (!member) return res.status(403).json({ error: 'Not a member of this project' });

  req.project = project;
  req.projectRole = member.role;
  next();
};
```

---

## Complete Authentication Flow Example

### Frontend Implementation (React)

```javascript
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// Signup
function SignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'member'
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const { error: err } = await response.json();
        throw new Error(err);
      }

      const { token, user } = await response.json();
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      <input
        type="text"
        placeholder="Full Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
      />
      <input
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={formData.password}
        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        required
      />
      <select
        value={formData.role}
        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
      >
        <option value="member">Member</option>
        <option value="admin">Admin</option>
      </select>
      <button type="submit">Sign Up</button>
    </form>
  );
}

// Login
function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        const { error: err } = await response.json();
        throw new Error(err);
      }

      const { token, user } = await response.json();
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button type="submit">Login</button>
    </form>
  );
}

// Protected Route Component
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('authToken');
  const navigate = useNavigate();

  if (!token) {
    navigate('/login');
    return null;
  }

  return children;
}

// API Helper with Auto-Token Injection
export const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('authToken');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers
  });

  if (response.status === 401) {
    // Token expired; redirect to login
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  return response;
};
```

### Backend Integration (Express)

```javascript
// routes/projects.js
const { authenticate, requireAdmin, requireProjectAccess } = require('../middleware');

// Only authenticated users can list projects
router.get('/', authenticate, (req, res) => {
  if (req.user.role === 'admin') {
    // Admins see all projects
    const projects = db.prepare('SELECT * FROM projects').all();
    res.json(projects);
  } else {
    // Members see only their projects
    const projects = db.prepare(`
      SELECT DISTINCT p.* FROM projects p
      JOIN project_members pm ON p.id = pm.project_id
      WHERE pm.user_id = ?
    `).all(req.user.id);
    res.json(projects);
  }
});

// Only admins can create projects
router.post('/', authenticate, requireAdmin, (req, res) => {
  // Create project logic
});

// Both admins and members can access if they own/are members of project
router.get('/:id', authenticate, requireProjectAccess, (req, res) => {
  res.json(req.project);
});
```

---

## Security Best Practices

1. **Store Tokens Securely**
   - Use `localStorage` or `sessionStorage` (not in cookies for this app)
   - Never expose tokens in query parameters or logs
   - Clear tokens on logout

2. **Use HTTPS in Production**
   - Always transmit tokens over encrypted connections
   - Set `JWT_SECRET` to a strong, random value in production

3. **Password Requirements**
   - Enforce minimum length (6+ characters)
   - Hash with bcrypt (minimum 10 rounds)
   - Never log or return unhashed passwords

4. **Token Expiration**
   - Set reasonable expiration times (7 days default)
   - Implement refresh token rotation in production

5. **Rate Limiting**
   - Implement rate limiting on `/login` and `/signup` endpoints
   - Prevent brute force attacks

6. **Input Validation**
   - Validate email format
   - Trim and lowercase emails for consistency
   - Validate role values before database insertion

---

## Troubleshooting

### "No token provided"
**Cause:** Authorization header missing or doesn't start with `Bearer `

**Solution:**
```javascript
// ✗ Wrong
headers: { 'Authorization': 'your-token' }

// ✓ Correct
headers: { 'Authorization': `Bearer ${token}` }
```

### "Invalid token"
**Cause:** Token signature invalid, expired, or malformed

**Solution:**
- Token has been tampered with: get a new one by logging in again
- Token is expired (7 days): log in again
- Wrong `JWT_SECRET`: ensure `JWT_SECRET` env var matches server

### "User not found"
**Cause:** User account deleted from database; token references non-existent user

**Solution:** Log in again to create a new session

### "Admin access required"
**Cause:** User role is `member`, not `admin`

**Solution:** Ask an admin to promote the user or use an admin account

---

## Testing with Demo Accounts

Use these pre-seeded accounts to test authentication:

| Email | Password | Role |
|-------|----------|------|
| `admin@demo.com` | `demo123` | Admin |
| `member@demo.com` | `demo123` | Member |

Run the seed script:
```bash
node server/seed.js
```

Test login via cURL:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "email": "admin@demo.com", "password": "demo123" }'
```

---

## Environment Configuration

| Variable | Example | Purpose |
|----------|---------|---------|
| `JWT_SECRET` | `your-secret-key-here` | Signs and verifies JWT tokens; **must change in production** |
| `PORT` | `5000` | Server port (Railway sets this automatically) |
| `DB_DIR` | `./data` | SQLite database directory |

**Production Setup:**
```bash
# Generate a strong JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Set in environment
export JWT_SECRET=your-generated-secret-here
```

---

## API Summary Table

| Method | Endpoint | Auth Required | Params | Description |
|--------|----------|---|--------|---|
| POST | `/api/auth/signup` | No | name, email, password, role | Register new user |
| POST | `/api/auth/login` | No | email, password | Authenticate and get token |
| GET | `/api/auth/me` | Yes | — | Get current user profile |
| GET | `/api/auth/users` | Yes | — | List all users (for assignment) |

---

## Next Steps

- Implement token refresh endpoint for better UX
- Add password reset functionality
- Implement rate limiting on auth endpoints
- Add email verification for new signups
- Add multi-factor authentication (MFA) for admins
