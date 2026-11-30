import { useContext, useEffect, useRef, useState } from "react";
import { AppContext } from "../context/AppContext";
import { NavLink, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { AlertTriangle, EllipsisVertical, Heart, Loader2, Pencil, Trash2, X } from "lucide-react";
import EditProfileModel from "../components/EditProfileModel";
import assets from "../assets/assets";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";

function Profile() {
  const { api, navigate, setUser, user } = useContext(AppContext);
  const { userId } = useParams();
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);
  const [active, setActive] = useState("post");
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [profile, setProfile] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const dropdownRef = useRef(null);

  // Fetching user profile //
  const fetchList = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(`/api/user/profile/${userId}`);

      if (response.data.success) {
        setPosts(response.data.posts);
        setStories(response.data.stories);
        setProfile(response.data.user);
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

  /// To get conversationId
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
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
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
      <div className="text-center">
        <p className="text-blue-600 font-bold text-sm">Loading Profile...</p>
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
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Profile info */}
      {(active === "post" || active === "stories") && profile && (
        <div className="relative">
          {/* Profile edit button and navigation */}
          {profile?._id === (user?._id || user?.id) && (
            <div ref={dropdownRef} className="absolute top-0 right-0 z-30">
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
          {/* Profile */}
          <div className="flex flex-col items-center text-center gap-3">
            {profile.profilePic ? (
              <img
                className="w-28 h-28 rounded-full object-cover bg-gray-200"
                src={getOptimizedImageUrl(profile.profilePic?.url, { width: 250, height: 250, crop: "fill" }) || assets.profile_icon}
                alt={profile.name}
              />
            ) : (
              <p className="h-32 w-32 rounded-full bg-gray-300 text-sm flex items-center justify-center font-bold text-gray-700">
                Add Image
              </p>
            )}

            <div>
              <h2 className="text-xl font-semibold">{profile.name}</h2>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-10 flex-col">
        <div className="flex justify-center gap-10 border-b">
          <button
            onClick={() => setActive("post")}
            className={`pb-3 text-sm font-medium transition ${
              active === "post" ? "border-b-2 border-black text-black" : "text-gray-500 hover:text-black"
            }`}
          >
            Posts
          </button>

          <button
            onClick={() => setActive("stories")}
            className={`pb-3 text-sm font-medium transition ${
              active === "stories" ? "border-b-2 border-black text-black" : "text-gray-500 hover:text-black"
            }`}
          >
            Stories
          </button>
          {profile?._id !== user?._id && (
            <button
              onClick={() => fetchConversationId(profile?._id)}
              className={`pb-3 text-sm font-medium transition text-blue-600
            }`}
            >
              Message
            </button>
          )}
        </div>

        {/* Content */}

        {/* Post */}
        <div className="mt-8">
          {active === "post" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 max-w-6xl w-full">
              {posts.length === 0 ? (
                <div className="col-span-full flex justify-center">
                  <p className="text-lg font-bold">No post!</p>
                </div>
              ) : (
                posts.map((item) => (
                  <div
                    key={item._id}
                    className="group rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition"
                  >
                    <NavLink to={`/post/${item._id}`} state={{ post: { ...item, user: profile } }} className="no-underline text-black">
                      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 rounded-lg">
                        <img
                          src={getOptimizedImageUrl(item.image?.url, { width: 500 })}
                          alt={item.caption || "Post"}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition" />
                      </div>
                    </NavLink>

                    <div className="p-3">
                      <p className="text-sm text-gray-700 line-clamp-2">{item.caption}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 ">
              {/* Stories */}
              {stories.length === 0 ? (
                <p className=" text-lg font-bold">No Stories!</p>
              ) : (
                stories.map((item) => (
                  <div
                    key={item._id}
                    className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition"
                  >
                    <NavLink to={`/story/${item._id}`} className="no-underline text-black">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center font-bold text-gray-700">
                          {item.user?.name?.charAt(0) || "U"}
                        </div>
                        <p className="text-xs text-gray-400">{new Date(item.createdAt).toLocaleDateString()}</p>
                      </div>

                      <h2 className="font-semibold text-lg mb-2 line-clamp-1">{item.title}</h2>

                      <p className="text-gray-600 text-sm line-clamp-4">{item.content}</p>

                      <div className="flex justify-between items-center mt-5 pt-4 border-t">
                        <span className="flex text-sm text-gray-500 gap-1 mt-1 ">
                          <Heart
                            className={`text-black font-bold ${item?.liked ? "text-white bg-red-500  rounded-full p-1  " : ""}`}
                          />
                          {item.likes.length || 0}
                        </span>
                      </div>
                    </NavLink>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
