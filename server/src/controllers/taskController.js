const Task = require("../models/Task");
const Project = require("../models/Project");
const { createTaskSchema, updateTaskSchema } = require("../utils/validators");

const createTask = async (req, res) => {
  try {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const { title, description, projectId, assignedTo, dueDate, status } = parsed.data;
    const project = await Project.findById(projectId);

    if (!project) return res.status(404).json({ message: "Project not found" });

    if (!project.members.map(String).includes(req.user._id.toString())) {
      return res.status(403).json({ message: "Not a project member" });
    }

    const assigneeId = assignedTo.toString();
    if (!project.members.map(String).includes(assigneeId)) {
      if (req.user.role === "admin") {
        project.members.push(assigneeId);
        await project.save();
      } else {
        return res.status(400).json({ message: "Assignee must be a project member" });
      }
    }

    const task = await Task.create({
      title,
      description: description || "",
      project: projectId,
      assignedTo,
      dueDate,
      status: status || "todo",
      createdBy: req.user._id,
    });

    return res.status(201).json(task);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create task", error: error.message });
  }
};

const getTasks = async (req, res) => {
  try {
    const { projectId } = req.query;
    const query = {};

    if (req.user.role === "member") {
      query.assignedTo = req.user._id;
    }

    if (projectId) query.project = projectId;

    const tasks = await Task.find(query)
      .populate("assignedTo", "name email")
      .populate("project", "name")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    return res.json(tasks);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch tasks", error: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const task = await Task.findById(req.params.taskId).populate("project");
    if (!task) return res.status(404).json({ message: "Task not found" });

    const userId = req.user._id.toString();
    const assigneeId = (task.assignedTo._id || task.assignedTo).toString();
    const isAssignee = assigneeId === userId;

    if (!isAssignee) {
      return res.status(403).json({ message: "Only the assigned user can update task progress" });
    }

    const { title, description, assignedTo, dueDate, status } = parsed.data;
    if (title !== undefined || description !== undefined || assignedTo !== undefined || dueDate !== undefined) {
      return res.status(400).json({ message: "Only status (progress) can be updated" });
    }
    if (status === undefined) {
      return res.status(400).json({ message: "Status is required" });
    }

    task.status = status;
    await task.save();

    return res.json(task);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update task", error: error.message });
  }
};

const dashboard = async (req, res) => {
  try {
    const query = req.user.role === "member" ? { assignedTo: req.user._id } : {};
    const tasks = await Task.find(query);

    const total = tasks.length;
    const byStatus = {
      todo: tasks.filter((t) => t.status === "todo").length,
      in_progress: tasks.filter((t) => t.status === "in_progress").length,
      done: tasks.filter((t) => t.status === "done").length,
    };

    const now = new Date();
    const overdue = tasks.filter((t) => t.status !== "done" && new Date(t.dueDate) < now).length;

    return res.json({ total, byStatus, overdue });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load dashboard", error: error.message });
  }
};

module.exports = { createTask, getTasks, updateTask, dashboard };
