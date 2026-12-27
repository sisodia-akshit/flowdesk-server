const { Server } = require("socket.io");
const CustomError = require("../shared/errors/CustomError");
const cookie = require("cookie");
const corsOptions = require("../shared/corsOptions");
const { verifyAccessToken } = require("../shared/jwt");


let io;

exports.initSocket = (server) => {
  io = new Server(server, {
    cors: corsOptions
  });

  io.use(async (socket, next) => {
    try {
      const rawCookie = socket.handshake.headers.cookie;
      const parsed = rawCookie ? cookie.parse(rawCookie) : {};
      const token = parsed?.token || socket.handshake.auth?.token;

      if (!token) next(new CustomError("Authentication required.", 401));
      const decoded = verifyAccessToken(token);
      socket.user = decoded;
      next();
    } catch (error) {
      return next(error);
    }
  });

  io.on("connection", async (socket) => {
    socket.join(socket.user.id);
    socket.join(`session:${socket.sessionId}`);
    console.log(`${socket.user.name} Connected`, socket.id);
  });

  return io;

};

exports.getIO = () => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};