import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { AppContext } from "./AppContext";
import toast from "react-hot-toast";

/// Socket-io ///
const socket = io(import.meta.env.VITE_BACKEND_URL, {
  withCredentials: true,
  autoConnect: false,
});

const AppContextProvider = (props) => {
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const navigate = useNavigate();

  // Navigation memory cache (Stale-While-Revalidate)
  const [postList, setPostList] = useState([]);
  const [hotelsList, setHotelsList] = useState([]);
  const [storiesList, setStoriesList] = useState([]);
  const [postCache, setPostCache] = useState({});
  const [hotelCache, setHotelCache] = useState({});
  const [storyCache, setStoryCache] = useState({});
  const [messageUsers, setMessageUsers] = useState([]);
  const [unreadCountsMap, setUnreadCountsMap] = useState({});
  const [unreadConversationsCount, setUnreadConversationsCount] = useState(0);
  const [messageCache, setMessageCache] = useState({});

  //  for Payment
  const currency = "₹";
  const taxes = 600;

  /// Backend  ///
  const api = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
    withCredentials: true,
  });

  /// Refresh unread counts ///
  const refreshUnreadCount = useCallback(async () => {
    if (!user) {
      setUnreadCountsMap({});
      setUnreadConversationsCount(0);
      return;
    }
    try {
      const response = await api.get("/api/messages/count");
      if (response.data.success) {
        const map = {};
        (response.data.unreadCounts || []).forEach((item) => {
          map[item._id] = item.count;
        });
        setUnreadCountsMap(map);
        setUnreadConversationsCount(response.data.unreadConversationsCount || 0);
      }
    } catch (error) {
      console.error(error);
    }
  }, [user]);

  /// To get the user ///
  const fetchUser = async () => {
    try {
      const response = await api.get("/api/user/me");
      if (response.data.success) {
        setUser(response.data.user);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  // Connect socket and subscribe to live unread message notifications when authenticated
  useEffect(() => {
    if (!user) {
      if (socket.connected) socket.disconnect();
      setUnreadCountsMap({});
      setUnreadConversationsCount(0);
      return;
    }

    if (!socket.connected) {
      socket.connect();
    }

    refreshUnreadCount();

    const handleNewMessageNotification = ({ conversationId, message }) => {
      refreshUnreadCount();
      if (conversationId && message) {
        setMessageUsers((prev) =>
          prev.map((item) =>
            item.conversationId?.toString() === conversationId.toString()
              ? {
                  ...item,
                  hasMessages: true,
                  lastMessage: message.text,
                  lastMessageAt: message.createdAt || new Date().toISOString(),
                }
              : item,
          ),
        );
      }
    };

    socket.on("newMessageNotification", handleNewMessageNotification);
    return () => {
      socket.off("newMessageNotification", handleNewMessageNotification);
    };
  }, [user, refreshUnreadCount]);

  /// Logout ///
  const handleLogout = async () => {
    try {
      const response = await api.post("/api/user/logout");
      if (response.data.success) {
        localStorage.removeItem("user");
        if (socket.connected) socket.disconnect();
        setUser(null);
        setMessageUsers([]);
        setUnreadCountsMap({});
        setUnreadConversationsCount(0);
        setMessageCache({});
        window.location.href = "/";
        toast.success(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  const value = {
    api,
    socket,
    setUser,
    user,
    authLoading,
    navigate,
    showLogin,
    setShowLogin,
    handleLogout,
    currency,
    taxes,
    postList,
    setPostList,
    hotelsList,
    setHotelsList,
    storiesList,
    setStoriesList,
    postCache,
    setPostCache,
    hotelCache,
    setHotelCache,
    storyCache,
    setStoryCache,
    messageUsers,
    setMessageUsers,
    unreadCountsMap,
    setUnreadCountsMap,
    unreadConversationsCount,
    setUnreadConversationsCount,
    refreshUnreadCount,
    messageCache,
    setMessageCache,
  };
  return <AppContext.Provider value={value}>{props.children}</AppContext.Provider>;
};

export default AppContextProvider;
