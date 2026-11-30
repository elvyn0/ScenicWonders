import { useContext, useState, useEffect } from "react";
import { AppContext } from "../context/AppContext";
import toast from "react-hot-toast";
import { Link, NavLink } from "react-router-dom";
import { BookOpen, Heart, PenSquare, Search } from "lucide-react";
import assets from "../assets/assets";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";

function Stories() {
  const { api, storiesList, setStoriesList } = useContext(AppContext);
  const [loading, setLoading] = useState(storiesList.length === 0);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetching Stories (Stale-While-Revalidate)
  const fetchList = async (isBackground = false) => {
    try {
      if (!isBackground) setLoading(true);
      setError(null);

      const response = await api.get("/api/story/list");
      if (response.data.success) {
        setStoriesList(response.data.stories);
        setError(null);
      } else {
        if (!isBackground) toast.error(response.data.message);
        if (storiesList.length === 0) setError("Failed to load data");
      }
    } catch (err) {
      console.error(err);
      if (!isBackground && storiesList.length === 0) {
        toast.error(err.response?.data?.message || "Something went wrong");
        setError("Server not responding...");
      }
    } finally {
      setLoading(false);
    }
  };

  // Handling Like
  const handleLike = async (id) => {
    try {
      const response = await api.post(`/api/story/like/${id}`, {});
      if (response.data.success) {
        setStoriesList((prev) =>
          prev.map((item) =>
            item._id === id ? { ...item, likes: response.data.likes, liked: response.data.liked } : item,
          ),
        );
      } else {
        toast.error(response.data.message);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Like failed");
    }
  };

  useEffect(() => {
    fetchList(storiesList.length > 0);
  }, []);

  const filteredStories = storiesList.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title?.toLowerCase().includes(q) ||
      item.content?.toLowerCase().includes(q) ||
      item.user?.name?.toLowerCase().includes(q)
    );
  });

  // Handling error state when no data exists //
  if (error && storiesList.length === 0)
    return (
      <div className="min-h-screen bg-gray-50/70 flex items-center justify-center px-4">
        <div className="text-center text-base text-red-600 font-semibold py-16">
          <p className="mb-0">{error}</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50/70 pb-12">
      {/* Top Stories Banner */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-600 mb-1">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Community Journals</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mb-0">
              Travel Stories
            </h1>
            <p className="text-sm text-gray-500 mt-1 mb-0">
              Real journeys, tips, and reflections shared by travelers.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stories or authors..."
                className="w-full pl-9 pr-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-full focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition"
              />
            </div>

            <Link
              to="/storiesPost"
              className="no-underline inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-sm transition active:scale-95 shrink-0"
            >
              <PenSquare className="w-4 h-4" />
              <span>Write Story</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Skeletons on initial cold load only */}
        {loading && storiesList.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-gray-200" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-24 bg-gray-200 rounded" />
                    <div className="h-3 w-16 bg-gray-100 rounded" />
                  </div>
                </div>
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="space-y-2">
                  <div className="h-3 bg-gray-100 rounded w-full" />
                  <div className="h-3 bg-gray-100 rounded w-5/6" />
                  <div className="h-3 bg-gray-100 rounded w-4/6" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredStories.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl py-14 px-6 text-center shadow-sm">
            <p className="text-base font-semibold text-gray-800 mb-1">No stories found</p>
            <p className="text-sm text-gray-500 mb-5">
              {searchQuery ? "Try a different search keyword." : "Be the first to share a travel story."}
            </p>
            <Link
              to="/storiesPost"
              className="no-underline inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm transition"
            >
              <PenSquare className="w-4 h-4" />
              <span>Write a Story</span>
            </Link>
          </div>
        ) : (
          /* Stories Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredStories.map((item) => (
              <div
                key={item._id}
                className="group bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* User */}
                  <NavLink
                    to={`/profile/${item.user?._id}`}
                    className="no-underline text-black inline-flex items-center gap-3 mb-4"
                  >
                    <img
                      src={
                        getOptimizedImageUrl(item.user?.profilePic?.url, { width: 80, height: 80, crop: "fill" }) ||
                        assets.profile_icon
                      }
                      alt={item.user?.name || "User"}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = assets.profile_icon;
                      }}
                      className="w-10 h-10 rounded-full object-cover bg-gray-100 ring-1 ring-gray-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-gray-900 truncate mb-0">
                        {item.user?.name || "Unknown"}
                      </p>
                      <p className="text-xs text-gray-400 mb-0">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </NavLink>

                  <NavLink to={`/story/${item._id}`} state={{ story: item }} className="no-underline block">
                    {/* Title */}
                    <h2 className="font-bold text-base sm:text-lg text-gray-900 mb-2 line-clamp-1 group-hover:text-red-600 transition-colors">
                      {item.title}
                    </h2>

                    {/* Content */}
                    <p className="text-gray-600 text-sm leading-relaxed line-clamp-4 mb-0">{item.content}</p>
                  </NavLink>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleLike(item._id)}
                    aria-label="Like story"
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition active:scale-95 ${
                      item?.liked
                        ? "bg-red-50 text-red-600 border border-red-100"
                        : "bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${item?.liked ? "fill-red-500 text-red-500" : "text-gray-500"}`}
                    />
                    <span>{item?.likes?.length || 0}</span>
                  </button>

                  <NavLink
                    to={`/story/${item._id}`}
                    state={{ story: item }}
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
  );
}

export default Stories;
