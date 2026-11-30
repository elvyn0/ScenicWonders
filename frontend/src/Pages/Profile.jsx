import { useContext, useEffect, useRef, useState } from "react";
import { AppContext } from "../context/AppContext";
import { Link, NavLink, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  BookOpen,
  Camera,
  EllipsisVertical,
  Heart,
  Image as ImageIcon,
  Loader2,
  MessageCircle,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import EditProfileModel from "../components/EditProfileModel";
import assets from "../assets/assets";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";

function Profile() {
  const { api, navigate, setUser, user } = useContext(AppContext);
  const { userId } = useParams();
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [messaging, setMessaging] = useState(false);
  const [error, setError] = useState(null);
  const [active, setActive] = useState("post");
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [profile, setProfile] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const dropdownRef = useRef(null);

  const currentUserId = user?._id || user?.id;
  const isOwnProfile = Boolean(profile?._id && currentUserId && profile._id === currentUserId);

  // Fetching user profile //
  const fetchList = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(`/api/user/profile/${userId}`);

      if (response.data.success) {
        setPosts(response.data.posts || []);
        setStories(response.data.stories || []);
        setProfile(response.data.user);
        setError(null);
      } else {
        toast.error(response.data.error || response.data.message || "Failed to load data");
        setError("Failed to load data");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Something went wrong");
      setError("Server not responding...");
    } finally {
      setLoading(false);
    }
  };

  /// To get conversationId
  const fetchConversationId = async (receiverId) => {
    if (!user) {
      toast.error("Please login first to send a message");
      return;
    }
    if (!receiverId || messaging) return;

    try {
      setMessaging(true);
      const response = await api.post("/api/conversation", { receiverId });

      if (response.data.success) {
        const conversationId = response.data.conversationId;
        navigate(`/message/${conversationId}`, {
          state: { receiver: profile },
        });
      } else {
        toast.error("Failed to create conversation");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setMessaging(false);
    }
  };

  // Handling Delete user
  const handleDeleteUser = async () => {
    try {
      setDeleting(true);

      const response = await api.delete("/api/user/delete-account");

      if (response.data.success) {
        toast.success(response.data.message);
        localStorage.removeItem("user");
        setUser(null);
        setShowConfirm(false);
        navigate("/");
      } else {
        toast.error(response.data.message);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, [userId]);

  useEffect(() => {
    if (!showDropdown && !showConfirm) return;

    const handleClickOutside = (e) => {
      if (showDropdown && dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setShowDropdown(false);
        if (showConfirm && !deleting) setShowConfirm(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showDropdown, showConfirm, deleting]);

  // Handling Loading state //
  if (loading)
    return (
      <div className="min-h-screen bg-gray-50/70 py-8 px-4">
        <div className="max-w-6xl mx-auto space-y-8 animate-pulse">
          <div className="bg-white border border-gray-100 rounded-3xl p-8 flex flex-col items-center gap-4 shadow-sm">
            <div className="w-28 h-28 rounded-full bg-gray-200" />
            <div className="h-5 w-40 bg-gray-200 rounded" />
            <div className="flex gap-4">
              <div className="h-8 w-20 bg-gray-100 rounded-full" />
              <div className="h-8 w-20 bg-gray-100 rounded-full" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm">
                <div className="aspect-[3/4] bg-gray-200" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );

  // Handling error state //
  if (error)
    return (
      <div className="min-h-screen bg-gray-50/70 flex items-center justify-center px-4">
        <div className="text-center text-base text-red-600 font-semibold py-16">
          <p className="mb-0">{error}</p>
        </div>
      </div>
    );

  const profileAvatarUrl = getOptimizedImageUrl(profile?.profilePic?.url, {
    width: 250,
    height: 250,
    crop: "fill",
  });

  return (
    <div className="min-h-screen bg-gray-50/70 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {/* Profile Card */}
        {profile && (
          <div className="relative bg-white border border-gray-100 rounded-3xl shadow-sm p-6 sm:p-8">
            {/* Profile edit button and navigation */}
            {isOwnProfile && (
              <div ref={dropdownRef} className="absolute top-4 right-4 sm:top-6 sm:right-6 z-30">
                <button
                  type="button"
                  aria-label="Profile options"
                  aria-expanded={showDropdown}
                  onClick={() => setShowDropdown((prev) => !prev)}
                  className="p-2 rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-200 transition"
                >
                  <EllipsisVertical className="w-5 h-5" />
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-100 rounded-xl shadow-lg ring-1 ring-black/5 py-1.5 z-40 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => {
                        setShowDropdown(false);
                        setShowEdit(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition text-left"
                    >
                      <Pencil className="w-4 h-4 text-gray-500 shrink-0" />
                      <span>Edit Profile</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowDropdown(false);
                        setShowConfirm(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition text-left"
                    >
                      <Trash2 className="w-4 h-4 text-red-500 shrink-0" />
                      <span>Delete Account</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Edit profile modal */}
            {showEdit && <EditProfileModel setShowEdit={setShowEdit} profile={profile} setProfile={setProfile} />}

            {/* Delete confirmation modal */}
            {showConfirm && (
              <div
                onClick={() => !deleting && setShowConfirm(false)}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-opacity duration-200"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="delete-account-title"
                  className="w-full max-w-sm rounded-2xl bg-white p-5 sm:p-6 shadow-2xl border border-gray-100"
                >
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={deleting}
                      aria-label="Close confirmation"
                      onClick={() => setShowConfirm(false)}
                      className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 transition"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="text-center px-1">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-red-50 border border-red-100 flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-red-600" />
                    </div>
                    <h3 id="delete-account-title" className="text-lg font-bold text-gray-900 mb-0">
                      Delete Account?
                    </h3>
                    <p className="text-sm text-gray-500 mt-1.5 mb-0">
                      This action is permanent and will delete all your profile data, posts, and stories.
                    </p>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row gap-2.5 mt-6">
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={() => setShowConfirm(false)}
                      className="w-full sm:flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={handleDeleteUser}
                      className="w-full sm:flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white text-sm font-semibold shadow-sm transition flex items-center justify-center gap-2 active:scale-95"
                    >
                      {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                      {deleting ? "Deleting..." : "Delete Account"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Profile Info */}
            <div className="flex flex-col items-center text-center gap-3">
              {profileAvatarUrl ? (
                <img
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover bg-gray-100 border-4 border-white shadow-md ring-1 ring-gray-200"
                  src={profileAvatarUrl}
                  alt={profile.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = assets.profile_icon;
                  }}
                />
              ) : isOwnProfile ? (
                <button
                  type="button"
                  onClick={() => setShowEdit(true)}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gray-100 hover:bg-gray-200 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 text-gray-600 transition cursor-pointer"
                >
                  <Camera className="w-5 h-5" />
                  <span className="text-xs font-semibold">Add Photo</span>
                </button>
              ) : (
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gray-100 border-4 border-white shadow-md ring-1 ring-gray-200 flex items-center justify-center text-2xl font-bold text-gray-600">
                  {profile.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}

              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-0">{profile.name}</h1>
                {profile.bio && <p className="text-sm text-gray-500 mt-1 mb-0 max-w-md">{profile.bio}</p>}
              </div>

              {/* Stats & Quick Actions */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 mt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-xs font-semibold text-gray-700">
                  <ImageIcon className="w-3.5 h-3.5 text-gray-500" />
                  {posts.length} {posts.length === 1 ? "Post" : "Posts"}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-xs font-semibold text-gray-700">
                  <BookOpen className="w-3.5 h-3.5 text-gray-500" />
                  {stories.length} {stories.length === 1 ? "Story" : "Stories"}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
                {isOwnProfile ? (
                  <button
                    type="button"
                    onClick={() => setShowEdit(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-xs sm:text-sm font-semibold text-gray-800 shadow-sm transition active:scale-95"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={messaging}
                    onClick={() => fetchConversationId(profile._id)}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-sm transition active:scale-95"
                  >
                    {messaging ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageCircle className="w-4 h-4" />}
                    <span>{messaging ? "Opening..." : "Message"}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mt-8">
          <div className="flex justify-center gap-8 border-b border-gray-200">
            <button
              type="button"
              onClick={() => setActive("post")}
              className={`pb-3 text-sm font-semibold transition inline-flex items-center gap-2 border-b-2 ${
                active === "post"
                  ? "border-gray-900 text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Posts</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200/70 text-gray-700">
                {posts.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActive("stories")}
              className={`pb-3 text-sm font-semibold transition inline-flex items-center gap-2 border-b-2 ${
                active === "stories"
                  ? "border-gray-900 text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Stories</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200/70 text-gray-700">
                {stories.length}
              </span>
            </button>
          </div>

          {/* Content */}
          <div className="mt-7">
            {active === "post" ? (
              posts.length === 0 ? (
                <div className="bg-white border border-gray-100 rounded-2xl py-12 px-6 text-center shadow-sm">
                  <p className="text-base font-semibold text-gray-800 mb-1">No posts yet</p>
                  <p className="text-sm text-gray-500 mb-4">
                    {isOwnProfile ? "Share your favorite travel moments." : "This traveler hasn't shared any posts yet."}
                  </p>
                  {isOwnProfile && (
                    <Link
                      to="/post"
                      className="no-underline inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-5 py-2 rounded-full text-xs sm:text-sm font-semibold shadow-sm transition"
                    >
                      Create Post
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
                  {posts.map((item) => (
                    <div
                      key={item._id}
                      className="group rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col"
                    >
                      <NavLink
                        to={`/post/${item._id}`}
                        state={{ post: { ...item, user: profile } }}
                        className="no-underline text-black flex-1 flex flex-col"
                      >
                        <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
                          <img
                            src={getOptimizedImageUrl(item.image?.url, { width: 500 })}
                            alt={item.caption || "Post"}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>

                        <div className="px-3 py-2.5">
                          <p className="text-xs sm:text-sm text-gray-700 line-clamp-2 mb-0 leading-snug">
                            {item.caption}
                          </p>
                        </div>
                      </NavLink>
                    </div>
                  ))}
                </div>
              )
            ) : stories.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-2xl py-12 px-6 text-center shadow-sm">
                <p className="text-base font-semibold text-gray-800 mb-1">No stories yet</p>
                <p className="text-sm text-gray-500 mb-4">
                  {isOwnProfile ? "Write about your recent journey." : "This traveler hasn't published any stories yet."}
                </p>
                {isOwnProfile && (
                  <Link
                    to="/storiesPost"
                    className="no-underline inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-5 py-2 rounded-full text-xs sm:text-sm font-semibold shadow-sm transition"
                  >
                    Write Story
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {stories.map((item) => (
                  <div
                    key={item._id}
                    className="group bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
                  >
                    <NavLink
                      to={`/story/${item._id}`}
                      state={{ story: { ...item, user: profile } }}
                      className="no-underline text-black block"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        {profileAvatarUrl ? (
                          <img
                            src={profileAvatarUrl}
                            alt={profile?.name || "User"}
                            className="w-10 h-10 rounded-full object-cover bg-gray-100 ring-1 ring-gray-200 shrink-0"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = assets.profile_icon;
                            }}
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-700 shrink-0">
                            {profile?.name?.charAt(0)?.toUpperCase() || "U"}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate mb-0">{profile?.name}</p>
                          <p className="text-xs text-gray-400 mb-0">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <h2 className="font-bold text-base sm:text-lg text-gray-900 mb-2 line-clamp-1 group-hover:text-red-600 transition-colors">
                        {item.title}
                      </h2>

                      <p className="text-gray-600 text-sm leading-relaxed line-clamp-4 mb-0">{item.content}</p>
                    </NavLink>

                    <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                        <Heart
                          className={`w-4 h-4 ${item?.liked ? "fill-red-500 text-red-500" : "text-gray-500"}`}
                        />
                        <span>{item.likes?.length || 0}</span>
                      </span>

                      <NavLink
                        to={`/story/${item._id}`}
                        state={{ story: { ...item, user: profile } }}
                        className="no-underline text-xs font-semibold text-gray-500 group-hover:text-red-600 inline-flex items-center gap-1 transition-colors"
                      >
                        <span>Read story</span>
                        <span aria-hidden="true">→</span>
                      </NavLink>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
