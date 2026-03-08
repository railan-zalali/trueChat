import express from "express";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./src/config/db.js";
// import './src/config/redis.js'; // Redis disabled for local dev without service

// Import Routes
import authRoutes from "./src/routes/auth.js";
import userRoutes from "./src/routes/users.js";
import roomRoutes from "./src/routes/rooms.js";
import uploadRoutes from "./src/routes/upload.js";
// import messageRoutes from './src/routes/messages.js';

import { notFound, errorHandler } from "./src/middlewares/errorHandler.js";
import socketHandler from "./src/socket/index.js";

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Serve static assets in production
if (process.env.NODE_ENV === "production") {
  const clientDistPath = path.join(__dirname, "../client/dist");
  app.use(express.static(clientDistPath));
} else {
  app.get("/", (req, res) => {
    res.send("ChatFlow API is running...");
  });
}

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/upload", uploadRoutes);

// Serve index.html for any other route (SPA Support)
if (process.env.NODE_ENV === "production") {
  const clientDistPath = path.join(__dirname, "../client/dist");
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) {
      return next();
    }
    res.sendFile(path.resolve(clientDistPath, "index.html"));
  });
}

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Socket.io Setup
const io = new Server(server, {
  pingTimeout: 60000,
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  },
});

socketHandler(io);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
