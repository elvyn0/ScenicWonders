const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const ConversationModel = require("../models/Conversation");

module.exports = (io) => {
  io.use((socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie;

      if (!cookieHeader) {
        return next(new Error("No authentication cookie"));
      }

      const cookies = cookie.parse(cookieHeader);
      const token = cookies.token;

      if (!token) {
        return next(new Error("Authentication token not found"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      socket.userId = decoded.id;

      next();
    } catch (error) {
      console.error("Authentication error");
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", (socket) => {
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    socket.on("joinConversation", (conversationId) => {
      socket.join(conversationId);
    });

    socket.on("sendMessage", async (message) => {
      const cleanMessage = {
        ...message,
        senderId: socket.userId,
      };

      io.to(message.conversationId).emit("receiveMessage", cleanMessage);

      try {
        const conversation = await ConversationModel.findById(message.conversationId)
          .select("members")
          .lean();
        if (conversation?.members) {
          conversation.members.forEach((memberId) => {
            if (memberId.toString() !== socket.userId?.toString()) {
              io.to(`user:${memberId.toString()}`).emit("newMessageNotification", {
                conversationId: message.conversationId,
                message: cleanMessage,
              });
            }
          });
        }
      } catch (err) {
        console.error("Socket notification error:", err.message);
      }
    });

    socket.on("disconnect", (reason) => {
      console.log("DISCONNECTED:", reason);
    });
  });
};
