
const express = require("express");
const http = require("http");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const morgan = require("morgan");
const { Server } = require("socket.io");

dotenv.config();

// Database connection
const connectDB = require("./config/db");

// Routes
const authRoutes = require("./routes/authRoute");
const userRoutes = require("./routes/userRoute");
const chatRoutes = require("./routes/chatRoute");

// Socket handler
const chatSocket = require("./sockets/chatSocket");

// Initialize Express
const app = express();
const server = http.createServer(app);

// Port and allowed frontend origins
const PORT = Number(process.env.PORT) || 3000;

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

// Socket.IO configuration
const io = new Server(server, {
  cors: corsOptions,
});

app.set("io", io);

// Initialize socket events
chatSocket(io);

// Middleware
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Test routes
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Broadway Chat API is running",
  });
});

app.get("/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend connection successful",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error("Server Error:", error.message);

  res.status(500).json({
    success: false,
    message: error.message || "Internal server error",
  });
});

// Server error handler
server.on("error", (error) => {
  console.error("Server startup error:", error.message);

  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use.`);
  }
});

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log("--------------------------------");
      console.log(" Chat Backend Started");
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Test: http://localhost:${PORT}/test`);
      console.log(`Login: http://localhost:${PORT}/api/auth/login`);
      console.log("--------------------------------");
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
