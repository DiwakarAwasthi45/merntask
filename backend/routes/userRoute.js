
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getTotalUsers,
} = require("../controllers/userController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Both USER and ADMIN can view users
router.get("/", protect, getAllUsers);

// Both USER and ADMIN can view user count
router.get("/count", protect, getTotalUsers);

// Both USER and ADMIN can view a user
router.get("/:id", protect, getUserById);

// Only ADMIN can update or delete users
router.put("/:id", protect, authorize("admin"), updateUser);
router.delete("/:id", protect, authorize("admin"), deleteUser);

module.exports = router;
