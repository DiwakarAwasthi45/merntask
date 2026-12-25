
const express = require("express");
const router = express.Router();

const {
  getMessages,
  getTotalMessages,
} = require("../controllers/chatController");

const { protect } = require("../middleware/authMiddleware");

router.get("/messages", protect, getMessages);
router.get("/count", protect, getTotalMessages);

module.exports = router;
