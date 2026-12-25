
const Message = require("../models/Message");

// GET CHAT HISTORY
const getMessages = async (req, res) => {
  try {
    const messages = await Message.find()
      .populate("sender", "name email")
      .sort({ createdAt: 1 })
      .limit(500);

    res.status(200).json({
      success: true,
      totalMessages: messages.length,
      messages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET TOTAL MESSAGE COUNT
const getTotalMessages = async (req, res) => {
  try {
    const totalMessages = await Message.countDocuments();

    res.status(200).json({
      success: true,
      totalMessages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getMessages,
  getTotalMessages,
};
