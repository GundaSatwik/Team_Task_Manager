import { useEffect, useState } from "react";
import { api } from "../api";
import { SITE_NAME, SITE_TAGLINE } from "../brand";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  const [projectForm, setProjectForm] = useState({ name: "", description: "" });
  const [teamForm, setTeamForm] = useState({ projectId: "", userId: "" });
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    projectId: "",
    assignedTo: "",
    dueDate: "",
    status: "todo",
  });

  const loadData = async () => {
    try {
      const requests = [
        api.get("/projects"),
        api.get("/tasks"),
        api.get("/tasks/dashboard"),
      ];
      if (user?.role === "admin") {
        requests.push(api.get("/projects/users"));
      }
      const [projectsRes, tasksRes, statsRes, usersRes] = await Promise.all(requests);
      setProjects(projectsRes.data);
      setTasks(tasksRes.data);
      setStats(statsRes.data);
      if (usersRes) {
        setUsers(usersRes.data);
      }
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard data");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const createProject = async (e) => {
    e.preventDefault();
    try {
      await api.post("/projects", projectForm);
      setProjectForm({ name: "", description: "" });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project");
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    try {
      await api.post("/tasks", taskForm);
      setTaskForm({ title: "", description: "", projectId: "", assignedTo: "", dueDate: "", status: "todo" });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create task");
    }
  };

  const addMemberToProject = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${teamForm.projectId}/members`, { userId: teamForm.userId });
      setTeamForm({ projectId: "", userId: "" });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add member");
    }
  };

  const updateStatus = async (taskId, status) => {
    try {
      await api.patch(`/tasks/${taskId}`, { status });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task");
    }
  };

  const currentProject = projects.find((project) => project._id === taskForm.projectId);

  return (
    <div className="page-shell page-shell--app">
      <div className="dashboard">
        <header className="dashboard-header">
          <div className="dashboard-title-wrap">
            <h1>{SITE_NAME}</h1>
            <p className="dashboard-subtitle">{SITE_TAGLINE}</p>
          </div>
          <div className="dashboard-header-actions">
            <span className="user-pill">
              <span>{user?.name}</span>
              <span className="user-pill__role">{user?.role}</span>
            </span>
            <ThemeToggle />
            <button type="button" className="btn-logout" onClick={logout}>
              Log out
            </button>
          </div>
        </header>

        {error && <p className="error">{error}</p>}

        {stats && (
          <section className="cards">
            <div className="card card--total">Total: {stats.total}</div>
            <div className="card card--todo">Todo: {stats.byStatus.todo}</div>
            <div className="card card--progress">In progress: {stats.byStatus.in_progress}</div>
            <div className="card card--done">Done: {stats.byStatus.done}</div>
            <div className="card card--overdue">Overdue: {stats.overdue}</div>
          </section>
        )}

      {user?.role === "admin" && (
        <section className="grid">
          <div className="panel">
            <h2>Create Project</h2>
            <form onSubmit={createProject}>
              <input
                placeholder="Project name"
                value={projectForm.name}
                onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                required
              />
              <textarea
                placeholder="Description"
                value={projectForm.description}
                onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
              />
              <button type="submit">Create Project</button>
            </form>

            <h3 className="panel-subtitle">Add member to project</h3>
            <form onSubmit={addMemberToProject}>
              <select
                value={teamForm.projectId}
                onChange={(e) => setTeamForm({ ...teamForm, projectId: e.target.value })}
                required
              >
                <option value="">Select project</option>
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name}
                  </option>
                ))}
              </select>
              <select
                value={teamForm.userId}
                onChange={(e) => setTeamForm({ ...teamForm, userId: e.target.value })}
                required
              >
                <option value="">Select user</option>
                {users
                  .filter((u) => u.role === "member")
                  .map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
              </select>
              <button type="submit">Add Member</button>
            </form>
          </div>

          <form onSubmit={createTask} className="panel">
            <h2>Create Task</h2>
            <input
              placeholder="Task title"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              required
            />
            <textarea
              placeholder="Description"
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
            />
            <select
              value={taskForm.projectId}
              onChange={(e) => setTaskForm({ ...taskForm, projectId: e.target.value, assignedTo: "" })}
              required
            >
              <option value="">Select project</option>
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>

            <select
              value={taskForm.assignedTo}
              onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
              required
              disabled={!currentProject}
            >
              <option value="">Assign to</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name}
                  {u.email ? ` (${u.email})` : ""}
                </option>
              ))}
            </select>
            {currentProject && (
              <p className="muted">
                Admins can pick any user; if they are not in this project yet, they are added automatically when you create the task.
              </p>
            )}

            <input
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              required
            />

            <button type="submit">Create Task</button>
          </form>
        </section>
      )}

      {user?.role === "member" && (
        <p className="muted member-hint">
          Tasks assigned to you appear below. Only admins can create tasks and assign them.
        </p>
      )}

      <section className="panel">
        <h2>Tasks</h2>
        <p className="muted">Only the person assigned to a task can change its status (progress).</p>
        <div className="task-list">
          {tasks.map((task) => {
            const overdue = task.status !== "done" && new Date(task.dueDate) < new Date();
            const assigneeId = String(task.assignedTo?._id ?? task.assignedTo ?? "");
            const canEditStatus = Boolean(user?.id && assigneeId && String(user.id) === assigneeId);
            return (
              <div key={task._id} className={`task-item ${overdue ? "task-overdue" : ""}`}>
                <div>
                  <h3>{task.title}</h3>
                  <p>
                    Project: {task.project?.name} | Assigned: {task.assignedTo?.name}
                  </p>
                  <p>Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                </div>
                <select
                  value={task.status}
                  onChange={(e) => updateStatus(task._id, e.target.value)}
                  disabled={!canEditStatus}
                  title={canEditStatus ? "Update progress" : "Only the assignee can update status"}
                >
                  <option value="todo">Todo</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
            );
          })}
        </div>
      </section>
      </div>
    </div>
  );
};

export default DashboardPage;
