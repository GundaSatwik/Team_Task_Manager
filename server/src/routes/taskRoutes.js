const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const { createTask, getTasks, updateTask, dashboard } = require("../controllers/taskController");

const router = express.Router();

router.use(protect);
router.get("/", getTasks);
router.get("/dashboard", dashboard);
router.post("/", authorize("admin"), createTask);
router.patch("/:taskId", updateTask);

module.exports = router;
