import { useContext, useState } from "react";
import { AppContext } from "../../../context/AppContext";
import toast from "react-hot-toast";
import { Send } from "lucide-react";

function MessageInput({ conversationId, onOptimisticSend, onSendSuccess, onSendError }) {
  const { api, socket, user } = useContext(AppContext);
  const [newMessage, setNewMessage] = useState("");

  // Send message
  const handleSend = async (e) => {
    e.preventDefault();

    const trimmed = newMessage.trim();
    if (!trimmed) return;

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const senderId = user?._id || user?.id;

    setNewMessage("");
    onOptimisticSend?.({
      _id: tempId,
      conversationId,
      senderId,
      text: trimmed,
      pending: true,
    });

    try {
      const response = await api.post("/api/messages/", { conversationId, text: trimmed });

      if (response.data.success) {
        const savedMessage = response.data.createNewMessage;
        onSendSuccess?.(tempId, savedMessage);
        socket.emit("sendMessage", savedMessage);
      } else {
        onSendError?.(tempId);
        setNewMessage(trimmed);
        toast.error(response.data.message || "Failed to send message");
      }
    } catch (error) {
      console.error(error);
      onSendError?.(tempId);
      setNewMessage(trimmed);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <form onSubmit={handleSend} className="p-2.5 sm:p-3 flex items-center gap-2.5 bg-white">
      <input
        type="text"
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        placeholder="Type a message..."
        className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition"
      />
      <button
        type="submit"
        disabled={!newMessage.trim()}
        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-xl transition flex items-center justify-center active:scale-95"
      >
        <Send className="w-5 h-5" />
      </button>
    </form>
  );
}

export default MessageInput;
