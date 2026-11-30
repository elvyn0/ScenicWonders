const express = require("express");
const auth = require("../middlewares/auth");
const { createMessage, getMessage, getUnreadCount, markConversationRead } = require("../controllers/messageController");

const router = express.Router();

router.post("/", auth, createMessage);
router.get("/count", auth, getUnreadCount);
router.patch("/read/:conversationId", auth, markConversationRead);
router.get("/:conversationId", auth, getMessage);

module.exports = router;
