const Project = require("../models/Project");
const User = require("../models/User");
const { createProjectSchema } = require("../utils/validators");

const createProject = async (req, res) => {
  try {
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const { name, description, memberIds = [] } = parsed.data;

    const project = await Project.create({
      name,
      description: description || "",
      createdBy: req.user._id,
      members: [...new Set([req.user._id.toString(), ...memberIds])],
    });

    return res.status(201).json(project);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create project", error: error.message });
  }
};

const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id })
      .populate("createdBy", "name email role")
      .populate("members", "name email role")
      .sort({ createdAt: -1 });

    return res.json(projects);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch projects", error: error.message });
  }
};

const addMember = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { userId } = req.body;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (!project.members.map(String).includes(req.user._id.toString())) {
      return res.status(403).json({ message: "Not a project member" });
    }

    if (!project.members.map(String).includes(userId)) {
      project.members.push(userId);
      await project.save();
    }

    return res.json(project);
  } catch (error) {
    return res.status(500).json({ message: "Failed to add member", error: error.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find({}, "name email role").sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch users", error: error.message });
  }
};

module.exports = { createProject, getProjects, addMember, getUsers };
