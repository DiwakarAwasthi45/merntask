
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Message = require("../models/Message");

const connectedUsers = new Map();

const chatSocket = (io) => {
  // Authenticate socket connection
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", async (socket) => {
    const user = socket.user;
    const userId = user._id.toString();

    console.log(`${user.name} connected`);

    socket.join("global-chat");

    connectedUsers.set(userId, (connectedUsers.get(userId) || 0) + 1);

    await User.findByIdAndUpdate(userId, { isOnline: true });

    io.to("global-chat").emit("user:joined", {
      userId,
      name: user.name,
      isOnline: true,
    });

    // SEND MESSAGE
    socket.on("message:send", async (data, callback) => {
      try {
        const content = data?.content?.trim();

        if (!content || content.length > 2000) {
          return callback?.({
            success: false,
            message: "Message must contain 1 to 2000 characters",
          });
        }

        // Save message in MongoDB
        const message = await Message.create({
          sender: user._id,
          content,
        });

        const savedMessage = await Message.findById(message._id)
          .populate("sender", "name email");

        // Broadcast to all connected users
        io.to("global-chat").emit("message:receive", savedMessage);

        callback?.({
          success: true,
          message: savedMessage,
        });
      } catch (error) {
        callback?.({
          success: false,
          message: "Unable to send message",
        });
      }
    });

    // DISCONNECT
    socket.on("disconnect", async () => {
      const count = connectedUsers.get(userId) || 0;

      if (count <= 1) {
        connectedUsers.delete(userId);

        await User.findByIdAndUpdate(userId, {
          isOnline: false,
        });

        io.to("global-chat").emit("user:left", {
          userId,
          name: user.name,
          isOnline: false,
        });
      } else {
        connectedUsers.set(userId, count - 1);
      }

      console.log(`${user.name} disconnected`);
    });
  });
};

module.exports = chatSocket;
