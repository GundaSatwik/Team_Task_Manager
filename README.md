# TaskNest (Team Task Manager — MERN)

Full-stack app: **TaskNest** — sign up / log in, admins manage projects and tasks, members update progress on assigned work. **MongoDB** + **Express REST** + **React (Vite)**.

## Features

- JWT authentication (signup / login)
- Roles: **admin** and **member**
- Admin: create projects, add members, create & assign tasks
- Member: dashboard for assigned tasks; **only the assignee** can change task status
- Dashboard stats: totals, status breakdown, overdue count

## Tech stack

- **Frontend:** React, Vite, React Router, Axios (`client/`)
- **Backend:** Node.js, Express (`server/`)
- **DB:** MongoDB Atlas + Mongoose
- **Validation:** Zod

## Local setup

### 1) Clone and install

```bash
git clone <your-github-repo-url>
cd ethara.ai_assignment

cd server && npm install
cd ../client && npm install
```

### 2) Environment variables

**Backend** — copy `server/.env.example` to `server/.env` and set:

| Variable      | Example / notes |
|---------------|-----------------|
| `PORT`        | `5001` (avoid macOS AirPlay on **5000**) |
| `MONGO_URI`   | Atlas connection string; use a **lowercase** DB name in the path (e.g. `/tasknest`) to avoid case conflicts |
| `JWT_SECRET`  | Long random string (e.g. `openssl rand -hex 64`) |

**Frontend** — copy `client/.env.example` to `client/.env`:

| Variable         | Example |
|------------------|---------|
| `VITE_API_URL`   | `http://127.0.0.1:5001/api` (match your backend `PORT`; use `127.0.0.1` if `localhost` misbehaves) |

### 3) Run

Terminal A (API):

```bash
cd server
npm run dev
```

Terminal B (UI):

```bash
cd client
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## API (REST)

| Method | Path | Who |
|--------|------|-----|
| `POST` | `/api/auth/signup` | Public |
| `POST` | `/api/auth/login` | Public |
| `GET`  | `/api/health` | Public |
| `GET`  | `/api/projects` | Authenticated |
| `POST` | `/api/projects` | **Admin** |
| `GET`  | `/api/projects/users` | **Admin** |
| `POST` | `/api/projects/:projectId/members` | **Admin** |
| `GET`  | `/api/tasks` | Authenticated |
| `GET`  | `/api/tasks/dashboard` | Authenticated |
| `POST` | `/api/tasks` | **Admin** |
| `PATCH`| `/api/tasks/:taskId` | **Assignee only** (status only) |

Base URL in production: `https://<your-backend-service>.up.railway.app/api` (no trailing slash before paths; your app mounts routes at `/api/...`).

---

## Deploy on Railway (mandatory for submission)

You need **three** things: **MongoDB Atlas** (or Railway Mongo plugin), **backend service**, **frontend service**. The live app URL you submit is usually the **frontend** URL; the frontend must call the **backend** using `VITE_API_URL`.

### A) MongoDB Atlas (if not already)

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) → create a free cluster.
2. **Database Access** → create a DB user (save username/password).
3. **Network Access** → **Allow access from anywhere** `0.0.0.0/0` (needed for Railway’s dynamic IPs on free tier).
4. **Connect** → **Drivers** → copy the URI, set password, and use a DB name in the path, e.g. `...mongodb.net/tasknest?retryWrites=true&w=majority`.

### B) Push code to GitHub

1. Create a new repository on GitHub (empty, no README required).
2. In your project folder:

```bash
git init
git add .
git commit -m "Initial commit: TaskNest MERN app"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

### C) Railway — backend service

1. Go to [Railway](https://railway.app) → sign in with GitHub.
2. **New Project** → **Deploy from GitHub repo** → select your repo.
3. **Add service** (or first deploy) → choose **same repo** → set:
   - **Root Directory:** `server`
   - **Build Command:** *(leave empty or `npm install` — Railway runs install automatically for Node)*
   - **Start Command:** `npm start` (runs `node src/index.js`)
4. Open the service → **Variables** → add:
   - `MONGO_URI` = your Atlas URI  
   - `JWT_SECRET` = long random secret  
   - `PORT` = Railway often sets this automatically; if not, add `PORT` = `8080` (or any port Railway assigns — your code uses `process.env.PORT`).
5. **Settings** → **Networking** → **Generate Domain** (public URL).
6. Copy the public URL, e.g. `https://your-api-production-xxxx.up.railway.app`.  
   - Health check: `https://.../api/health` should return `{"message":"Server healthy"}`.

### D) Railway — frontend service

1. In the **same Railway project**, **New** → **GitHub Repo** → same repo again.
2. Configure:
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start` (uses `vite preview` on `0.0.0.0` and `PORT` from Railway)
3. **Variables** → add:
   - `VITE_API_URL` = your **backend public URL** + `/api`  
     Example: `https://your-api-production-xxxx.up.railway.app/api`  
     **Important:** `VITE_*` vars are baked in at **build** time. After changing `VITE_API_URL`, trigger a **redeploy** (Redeploy) so `npm run build` runs again.
4. **Networking** → **Generate Domain** for the frontend.
5. Open the **frontend** URL in a browser and test: signup → login → admin flows → member flows.

### E) CORS

The API uses `cors()` with default (allows any origin). For a class demo that is fine. For production hardening you could restrict origins to your frontend URL.

### Troubleshooting

| Problem | What to check |
|---------|----------------|
| Frontend “Network Error” / wrong API | `VITE_API_URL` must be exact backend URL + `/api`; redeploy client after changing it. |
| Mongo errors / timeout | Atlas **Network Access** includes `0.0.0.0/0`; URI has correct password encoding (`@` → `%40`). |
| Backend crashes on start | Railway **Deploy Logs**; verify `MONGO_URI`, `JWT_SECRET`. |

---

## Submission checklist

| Deliverable | What to do |
|-------------|------------|
| **Live URL** | Your **Railway frontend** public URL (HTTPS). Test in an incognito window before submitting. |
| **GitHub repo** | Public repo (or invite reviewers if private — follow instructions). |
| **README** | This file: setup, env vars, API summary, Railway overview (you may add your live URLs as plain text if you want). |
| **2–5 min demo video** | Screen record: signup/login, admin creates project + adds member + creates task, member logs in and updates task status, dashboard / overdue if you have a due date in the past. |

---

## Brand name in the UI

The product name **TaskNest** and tagline live in `client/src/brand.js` (`SITE_NAME`, `SITE_TAGLINE`).
