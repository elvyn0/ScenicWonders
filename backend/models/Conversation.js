const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        updatedAt: true,
      },
    ],
  },
  { timestamps: true, versionKey: false },
);

conversationSchema.index({ members: 1, updatedAt: -1 });

module.exports = mongoose.model("ConversationModel", conversationSchema);
