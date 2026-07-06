# TaskFlow 🚀

TaskFlow is an enterprise-grade, high-performance, fully responsive, and secure **Task Management Application** built using the **MERN Stack** (MongoDB, Express, React, Node.js). 

Designed to resemble professional product management platforms like Jira, Trello, and Asana, TaskFlow helps team members organize workflows, track priorities, measure completion rates, and collaborate in real-time.

---

## 🌟 Core Features

- **Secure Session Management**: Complete user registration, login, and profile editing guarded by secure JWT (JSON Web Tokens), password hashing (`bcryptjs`), input sanitizers, and rate-limiters.
- **Kanban Board View**: Dynamic column boards (`Pending`, `In Progress`, `Completed`, `Cancelled`) with quick status updates and actions.
- **Tabular List View**: Detailed list rows featuring multi-criteria filter headers (Category, Priority, Status, Archive toggle) and server-side pagination.
- **Real-Time Data Sync**: Dual synchronization with backend databases and connected clients via Socket.IO for seamless collaboration.
- **Interactive Dashboard Analytics**:
  - Greeting card indicating daily remaining tasks.
  - Circular progress gauges (calculated completion rates).
  - SVG weekly trend chart (compares tasks created vs. completed).
  - Categorized breakdown lists with animated progress bars.
  - Lists of upcoming deadlines and recent events.
- **Granular Actions**: Duplicate tasks, archive tasks (with full restoration options), and complete profile management.
- **Sleek UX/UI**: Dual theme (light/dark mode) support, rich glassmorphic cards, Outfit/Inter typography, and skeleton page loading.

---

## 📂 Project Structure

```
task-manager/
├── package.json (root coordinator)
├── .gitignore
├── server/
│   ├── config/ (database connection)
│   ├── controllers/ (auth, task, dashboard logic)
│   ├── middleware/ (auth verification, sanitizers, error handler)
│   ├── models/ (User and Task schemas)
│   ├── routes/ (Express routers)
│   ├── validators/ (req body checkers)
│   ├── sockets/ (Socket.io room coordinators)
│   ├── app.js (Express app setups)
│   └── server.js (Server entry point)
└── client/
    ├── vite.config.js (Vite builder with JSX loader config)
    ├── index.html
    └── src/
        ├── main.js (react mount)
        ├── App.js (app router & layouts)
        ├── context/ (Auth, Theme, Socket, Toast providers)
        ├── services/ (api layer)
        ├── hooks/ (useForm custom handler)
        ├── components/ (Navbar, Sidebar, TaskCard, Modals, Toasts)
        ├── pages/ (Login, Register, Dashboard, Tasks, Profile)
        └── styles/ (Vanilla CSS stylesheets for layout & pages)
```

---

## ⚡ Quick Start

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/) (running locally on port `27017` or a MongoDB Atlas URI)

### 2. Installation
Install all dependencies for both frontend and backend using the root helper script:
```bash
npm run install-all
```

### 3. Setup Environment Variables
Create a `.env` file in the `server` directory (a template is provided in `server/.env`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=super_secret_jwt_key_taskflow_2026_enterprise_level
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 4. Running the Application
Launch both backend and frontend concurrently with one command:
```bash
npm run dev
```
- **Backend API**: `http://localhost:5000`
- **Frontend Client**: `http://localhost:5173`

---

## 🔒 Security Best Practices Implemented
- **Helmet**: Configures HTTP headers for defense against clickjacking and scripting threats.
- **Express Rate Limit**: Protects critical pathways (like authentication) from automated spam.
- **NoSQL Injection Sanitization**: Strips dangerous operators (like `$gt`, `$ne`) from incoming request payloads.
- **XSS Sanitization**: Escapes HTML tags in inputs to neutralize cross-site scripting vulnerabilities.
- **Centralized Error Boundary**: Prevents system trace leaks by formatting error responses uniformly.
