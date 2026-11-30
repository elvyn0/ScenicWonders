import { Link, useParams } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../../context/AppContext";
import toast from "react-hot-toast";
import MessageInput from "./MessageInput";
import { useRef } from "react";
import EmptyMessageState from "../EmptyMessageState";
import assets from "../../../assets/assets";
import { getOptimizedImageUrl } from "../../../utils/imageOptimizer";
function MessageRoom({ users = [], onSelectUser }) {
  const { conversationId } = useParams();
  const { api, socket, user } = useContext(AppContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState([]);
  const [conversation, setConversation] = useState(null);

  const userId = user?._id || user?.id;

  // Fetching  Conversation
  const fetchConversation = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(`/api/conversation/${conversationId}`);
      if (response.data.success) {
        setConversation(response.data.conversation);
        setError(null);
      } else {
        toast.error(response.data.error);
        setError("Failed to load data");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
      setError("Server not responding...");
    } finally {
      setLoading(false);
    }
  };

  const receiver = conversation?.members.find((member) => member._id !== userId);

  // Fetching Message
  const fetchMessage = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(`/api/messages/${conversationId}`);
      if (response.data.success) {
        setMessage(response.data.messages);
        setError(null);
      } else {
        toast.error(response.data.message);
        setError("Failed to load data");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
      setError("Server not responding...");
    } finally {
      setLoading(false);
    }
  };

  const bottomRef = useRef(null);

  useEffect(() => {
    if (user && conversationId) {
      fetchMessage();
      fetchConversation();
    }
  }, [user, conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [message]);

  useEffect(() => {
    if (!conversationId) return;

    socket.emit("joinConversation", conversationId);
  }, [conversationId]);

  // Socket.io listener
  useEffect(() => {
    if (!socket) return;

    const handler = (newMessage) => {
      setMessage((prev) => {
        const alreadyExists = prev.some((item) => item._id === newMessage._id);

        if (alreadyExists) {
          return prev;
        }

        return [...prev, newMessage];
      });
    };

    socket.on("receiveMessage", handler);

    return () => {
      socket.off("receiveMessage", handler);
    };
  }, [socket]);

  // Handling Loading state //
  if (loading)
    return (
      <div className="text-center">
        <p className="text-blue-600 font-bold text-sm">Loading Messages...</p>
      </div>
    );
  // Handling error state //
  if (error)
    return (
      <div className="text-center text-lg text-red-600 font-bold">
        <p>{error}</p>
      </div>
    );

  return (
    <div className={`flex flex-col w-full ${conversationId ? "h-[calc(100vh-4rem)] md:h-screen" : "h-full"}`}>
      {!conversationId ? (
        <EmptyMessageState users={users} onSelectUser={onSelectUser} />
      ) : (
        <>
          {/* Header */}
          {receiver && (
            <Link to={`/profile/${receiver._id}`} className="no-underline">
              <div className="flex gap-4 py-3 pl-4 border-b bg-blue-100">
                <img
                  src={getOptimizedImageUrl(receiver.profilePic?.url, { width: 100, height: 100, crop: "fill" }) || assets.profile_icon}
                  alt={receiver.name}
                  className="w-12 h-12 rounded-full object-cover bg-gray-200"
                />
                <p className="font-semibold text-gray-800">{receiver.name}</p>
              </div>
            </Link>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 overscroll-contain">
            {message.map((item) => {
              const isMe = item.senderId?.toString() === userId?.toString();

              return (
                <div key={item._id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                  <p className={`px-4 py-2 rounded-lg max-w-xs break-words ${isMe ? "bg-green-200" : "bg-blue-200"}`}>
                    {item.text}
                  </p>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Input (sticks bottom now) */}
          <div className="border-t bg-white">
            <MessageInput conversationId={conversationId} />
          </div>
        </>
      )}
    </div>
  );
}

export default MessageRoom;
