import { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import MessageRoom from "../components/common/Message/MessageRoom";
import toast from "react-hot-toast";
import assets from "../assets/assets";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";

function Message() {
  const { api, navigate, user, authLoading } = useContext(AppContext);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [users, setUsers] = useState([]);
  const [count, setCount] = useState({});

  // To get Users ///
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/api/user/users");

      if (response.data.success) {
        setUsers(response.data.users);
        setError(null);
      } else {
        toast.error(response.data.Message);
        setError("Failed to load data");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.messages || "Something went wrong");
      setError("Server not responding...");
    } finally {
      setLoading(false);
    }
  };

  /// To get conversationId ///

  const fetchConversationId = async (receiverId) => {
    try {
      const response = await api.post("/api/conversation", { receiverId });

      if (response.data.success) {
        const conversationId = response.data.conversationId;

        navigate(`/message/${conversationId}`);
      } else {
        toast.error("Failed to create conversation");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  // Message count
  const unreadMessageCount = async () => {
    try {
      const response = await api.get("/api/messages/count");

      if (response.data.success) {
        const map = {};

        response.data.unreadCounts.forEach((item) => {
          map[item._id] = item.count;
        });
        setCount(map);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      fetchUsers();
      unreadMessageCount();
    }
  }, [authLoading, user]);

  // Handling Loading state //
  if (loading)
    return (
      <div className="text-center">
        <p className="text-blue-600 font-bold text-sm">Loading Data...</p>
      </div>
    );
  // Handling error state //
  if (error)
    return (
      <div className="text-center text-lg text-red-600 font-bold">
        <p>{error}</p>
      </div>
    );

  const conversationUsers = users
    .filter((item) => item.conversationId && item.hasMessages)
    .sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0));

  return (
    <div className="flex flex-col md:flex-row w-full h-[calc(100vh-4rem)] md:h-screen bg-gray-50 overflow-hidden">
      {/* Left Sidebar - Active Conversations Only */}
      <div className="w-full md:w-72 lg:w-80 border-b md:border-b-0 md:border-r border-gray-200 bg-white flex flex-col max-h-[36vh] md:max-h-full shrink-0">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h1 className="text-xl font-bold text-blue-600 mb-0">Messages</h1>
          {conversationUsers.length > 0 && (
            <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-full">
              {conversationUsers.length}
            </span>
          )}
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5 overscroll-contain">
          {conversationUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-8 px-4 text-gray-400">
              <p className="text-sm font-medium text-gray-500 mb-1">No conversations yet</p>
              <p className="text-xs text-gray-400 mb-0">Select a user from the grid to start messaging.</p>
            </div>
          ) : (
            conversationUsers.map((item) => {
              const userConId = item.conversationId;
              const picUrl = typeof item.profilePic === "string" ? item.profilePic : item.profilePic?.url;

              return (
                <div
                  key={item._id}
                  onClick={() => fetchConversationId(item._id)}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-blue-50/70 transition-all duration-200 cursor-pointer group"
                >
                  <img
                    src={getOptimizedImageUrl(picUrl, { width: 80, height: 80, crop: "fill" }) || assets.profile_icon}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = assets.profile_icon;
                    }}
                    className="w-11 h-11 rounded-full object-cover bg-gray-100 border border-gray-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-gray-800 font-semibold text-sm truncate mb-0 group-hover:text-blue-700 transition-colors">
                      {item.name}
                    </p>
                    {item.lastMessage && (
                      <p className="text-xs text-gray-500 truncate mb-0 mt-0.5">{item.lastMessage}</p>
                    )}
                  </div>

                  {count?.[userConId] > 0 && (
                    <span className="bg-red-600 text-xs font-semibold min-w-[20px] h-5 px-1.5 text-white rounded-full flex items-center justify-center shrink-0">
                      {count[userConId]}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Area - Empty State & Scrollable Users Grid */}
      <div className="flex-1 min-w-0 h-full overflow-hidden">
        <MessageRoom users={users} onSelectUser={fetchConversationId} />
      </div>
    </div>
  );
}

export default Message;
