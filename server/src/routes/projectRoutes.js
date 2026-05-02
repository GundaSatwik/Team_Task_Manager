const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const { createProject, getProjects, addMember, getUsers } = require("../controllers/projectController");

const router = express.Router();

router.use(protect);
router.get("/", getProjects);
router.get("/users", authorize("admin"), getUsers);
router.post("/", authorize("admin"), createProject);
router.post("/:projectId/members", authorize("admin"), addMember);

module.exports = router;
