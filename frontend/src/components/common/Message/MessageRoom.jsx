import { Link, useLocation, useParams } from "react-router-dom";
import { useContext, useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { AppContext } from "../../../context/AppContext";
import toast from "react-hot-toast";
import MessageInput from "./MessageInput";
import EmptyMessageState from "../EmptyMessageState";
import assets from "../../../assets/assets";
import { getOptimizedImageUrl } from "../../../utils/imageOptimizer";

function MessageRoom({ users = [], usersLoading = false, openingUserId = null, onSelectUser }) {
  const { conversationId } = useParams();
  const location = useLocation();
  const { api, socket, user, messageCache, setMessageCache, setUnreadCountsMap, refreshUnreadCount } =
    useContext(AppContext);

  const cachedConversation = conversationId ? messageCache?.[conversationId] : null;
  const initialReceiver = location.state?.receiver || cachedConversation?.receiver || null;

  const [loadingMessages, setLoadingMessages] = useState(
    Boolean(conversationId && !cachedConversation?.messages),
  );
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(cachedConversation?.messages || []);
  const [receiver, setReceiver] = useState(initialReceiver);

  const userId = user?._id || user?.id;
  const bottomRef = useRef(null);
  const hasScrolledInitialRef = useRef(false);

  // Sync instant state when switching conversationId
  useEffect(() => {
    hasScrolledInitialRef.current = false;

    if (!conversationId) {
      setMessage([]);
      setReceiver(null);
      setLoadingMessages(false);
      setError(null);
      return;
    }

    const cached = messageCache?.[conversationId];
    const navReceiver = location.state?.receiver || cached?.receiver || null;

    setReceiver(navReceiver);
    setMessage(cached?.messages || []);
    setLoadingMessages(!cached?.messages);
    setError(null);

    // Clear unread count badge immediately on opening
    setUnreadCountsMap((prev) => {
      if (!prev?.[conversationId]) return prev;
      const next = { ...prev };
      delete next[conversationId];
      return next;
    });
  }, [conversationId]);

  // Fetch conversation metadata (only when receiver is not already known) and messages in parallel
  useEffect(() => {
    if (!user || !conversationId) return;

    let cancelled = false;
    const hasCachedMessages = Boolean(messageCache?.[conversationId]?.messages);
    const navOrCachedReceiver = location.state?.receiver || messageCache?.[conversationId]?.receiver || null;

    const loadRoomData = async () => {
      try {
        if (!hasCachedMessages) setLoadingMessages(true);

        const requests = [api.get(`/api/messages/${conversationId}`)];
        if (!navOrCachedReceiver) {
          requests.push(api.get(`/api/conversation/${conversationId}`));
        }

        const [msgRes, convRes] = await Promise.all(requests);
        if (cancelled) return;

        let resolvedReceiver = navOrCachedReceiver;
        if (convRes?.data?.success) {
          resolvedReceiver =
            convRes.data.conversation?.members?.find(
              (member) => member._id?.toString() !== userId?.toString(),
            ) || null;
          setReceiver(resolvedReceiver);
        }

        if (msgRes?.data?.success) {
          const freshMessages = msgRes.data.messages || [];
          setMessage(freshMessages);
          setError(null);
          setMessageCache((prev) => ({
            ...prev,
            [conversationId]: {
              receiver: resolvedReceiver || prev?.[conversationId]?.receiver || null,
              messages: freshMessages,
            },
          }));
          refreshUnreadCount();
        } else if (!hasCachedMessages) {
          toast.error(msgRes?.data?.message || "Failed to load messages");
          setError("Failed to load data");
        }
      } catch (err) {
        if (cancelled) return;
        console.error(err);
        if (!hasCachedMessages) {
          toast.error(err.response?.data?.message || "Something went wrong");
          setError("Server not responding...");
        }
      } finally {
        if (!cancelled) setLoadingMessages(false);
      }
    };

    loadRoomData();
    return () => {
      cancelled = true;
    };
  }, [user, conversationId]);

  useEffect(() => {
    if (!conversationId || message.length === 0) return;
    bottomRef.current?.scrollIntoView({
      behavior: hasScrolledInitialRef.current ? "smooth" : "auto",
    });
    hasScrolledInitialRef.current = true;
  }, [message, conversationId]);

  useEffect(() => {
    if (!conversationId || !socket) return;
    socket.emit("joinConversation", conversationId);
  }, [conversationId, socket]);

  // Socket.io listener
  useEffect(() => {
    if (!socket) return;

    const handler = (newMessage) => {
      if (conversationId && newMessage.conversationId?.toString() !== conversationId.toString()) {
        return;
      }

      setMessage((prev) => {
        const alreadyExists = prev.some((item) => item._id === newMessage._id);
        if (alreadyExists) return prev;

        const next = [...prev, newMessage];
        if (conversationId) {
          setMessageCache((cache) => ({
            ...cache,
            [conversationId]: {
              receiver: cache?.[conversationId]?.receiver || receiver || null,
              messages: next,
            },
          }));
        }
        return next;
      });

      if (conversationId && newMessage.senderId?.toString() !== userId?.toString()) {
        api
          .patch(`/api/messages/read/${conversationId}`)
          .then(() => refreshUnreadCount())
          .catch((err) => console.error(err));
      }
    };

    socket.on("receiveMessage", handler);

    return () => {
      socket.off("receiveMessage", handler);
    };
  }, [socket, conversationId, receiver, userId]);

  const handleOptimisticSend = (tempMsg) => {
    setMessage((prev) => [...prev, tempMsg]);
  };

  const handleSendSuccess = (tempId, savedMessage) => {
    setMessage((prev) => {
      const serverAlreadyDelivered = prev.some((item) => item._id === savedMessage._id);
      const next = serverAlreadyDelivered
        ? prev.filter((item) => item._id !== tempId)
        : prev.map((item) => (item._id === tempId ? savedMessage : item));

      if (conversationId) {
        setMessageCache((cache) => ({
          ...cache,
          [conversationId]: {
            receiver: cache?.[conversationId]?.receiver || receiver || null,
            messages: next,
          },
        }));
      }
      return next;
    });
  };

  const handleSendError = (tempId) => {
    setMessage((prev) => prev.filter((item) => item._id !== tempId));
  };

  const receiverPicUrl =
    typeof receiver?.profilePic === "string" ? receiver.profilePic : receiver?.profilePic?.url;

  return (
    <div
      className={`flex flex-col w-full min-w-0 ${
        conversationId ? "h-[calc(100dvh-4rem)] md:h-dvh" : "flex-1 md:h-full"
      }`}
    >
      {!conversationId ? (
        <EmptyMessageState
          users={users}
          usersLoading={usersLoading}
          openingUserId={openingUserId}
          onSelectUser={onSelectUser}
        />
      ) : (
        <>
          {/* Header - Renders immediately when receiver is available or as a sleek skeleton */}
          <div className="flex items-center gap-3 py-3 px-4 border-b bg-white shadow-sm shrink-0">
            <Link
              to="/message"
              aria-label="Back to messages"
              className="p-1.5 rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>

            {receiver ? (
              <Link to={`/profile/${receiver._id}`} className="flex items-center gap-3 no-underline min-w-0">
                <img
                  src={
                    getOptimizedImageUrl(receiverPicUrl, { width: 100, height: 100, crop: "fill" }) ||
                    assets.profile_icon
                  }
                  alt={receiver.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = assets.profile_icon;
                  }}
                  className="w-10 h-10 rounded-full object-cover bg-gray-200 border border-gray-200 shrink-0"
                />
                <p className="font-semibold text-gray-800 mb-0 truncate">{receiver.name}</p>
              </Link>
            ) : (
              <div className="flex items-center gap-3 animate-pulse">
                <div className="w-10 h-10 rounded-full bg-gray-200" />
                <div className="h-4 w-28 bg-gray-200 rounded" />
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 overscroll-contain">
            {loadingMessages && message.length === 0 ? (
              <div className="space-y-3 animate-pulse py-2">
                <div className="flex justify-start">
                  <div className="h-10 w-44 bg-blue-100/70 rounded-2xl" />
                </div>
                <div className="flex justify-end">
                  <div className="h-10 w-52 bg-emerald-100/70 rounded-2xl" />
                </div>
                <div className="flex justify-start">
                  <div className="h-10 w-36 bg-blue-100/70 rounded-2xl" />
                </div>
              </div>
            ) : error && message.length === 0 ? (
              <div className="flex items-center justify-center h-full text-sm text-red-600 font-semibold">
                <p>{error}</p>
              </div>
            ) : message.length === 0 ? (
              <div className="flex items-center justify-center h-full text-sm text-gray-400">
                Say hello to start the conversation!
              </div>
            ) : (
              message.map((item) => {
                const isMe = item.senderId?.toString() === userId?.toString();

                return (
                  <div key={item._id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <p
                      className={`px-4 py-2 rounded-2xl max-w-xs sm:max-w-md break-words mb-0 shadow-xs transition-opacity ${
                        isMe ? "bg-green-200 text-gray-900" : "bg-blue-100 text-gray-900"
                      } ${item.pending ? "opacity-75" : "opacity-100"}`}
                    >
                      {item.text}
                    </p>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input - Always mounted & ready immediately */}
          <div className="border-t bg-white shrink-0">
            <MessageInput
              conversationId={conversationId}
              onOptimisticSend={handleOptimisticSend}
              onSendSuccess={handleSendSuccess}
              onSendError={handleSendError}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default MessageRoom;
