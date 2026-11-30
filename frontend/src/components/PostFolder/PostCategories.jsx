import { useState } from "react";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";
import toast from "react-hot-toast";
import { useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import assets from "../../assets/assets";
import { getOptimizedImageUrl } from "../../utils/imageOptimizer";

function PostCategories() {
  const { api, postList, setPostList } = useContext(AppContext);
  const [loading, setLoading] = useState(postList.length === 0);
  const [error, setError] = useState(null);

  // Fetching Posts (Stale-While-Revalidate)
  const fetchList = async (isBackground = false) => {
    try {
      if (!isBackground) setLoading(true);
      setError(null);

      const response = await api.get("/api/post/list");

      if (response.data.success) {
        setPostList(response.data.posts);
        setError(null);
      } else {
        if (!isBackground) toast.error(response.data.message);
        if (postList.length === 0) setError("Failed to load data");
      }
    } catch (err) {
      console.error(err);
      if (!isBackground && postList.length === 0) {
        toast.error(err.response?.data?.message || "Something went wrong");
        setError("Server not responding...");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // If posts are already in memory, fetch in background without blocking UI
    fetchList(postList.length > 0);
  }, []);

  // Handling error state when no data exists //
  if (error && postList.length === 0)
    return (
      <div className="text-center text-lg text-red-600 font-bold py-10">
        <p>{error}</p>
      </div>
    );

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-red-600 mb-1">Travel Feed</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight mb-0">Posts</h2>
        <p className="text-sm text-gray-500 mt-1 mb-0">Snapshots captured by travelers across the community.</p>
      </div>

      {/* Skeleton loader on initial cold load only */}
      {loading && postList.length === 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm animate-pulse">
              <div className="flex gap-2.5 items-center px-3 py-2.5">
                <div className="w-8 h-8 rounded-full bg-gray-200 shrink-0" />
                <div className="h-3.5 w-20 bg-gray-200 rounded" />
              </div>
              <div className="aspect-[3/4] bg-gray-200" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* User Posts */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {postList.map((item) => (
            <div
              key={item._id}
              className="group rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col"
            >
              <Link
                to={`/profile/${item.user?._id}`}
                className="no-underline text-black px-3 py-2.5 flex gap-2.5 items-center"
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
                  className="w-8 h-8 rounded-full object-cover bg-gray-100 ring-1 ring-gray-200 shrink-0"
                />
                <p className="text-xs sm:text-sm font-semibold text-gray-800 truncate mb-0">
                  {item.user?.name || "Unknown"}
                </p>
              </Link>

              {/* Image */}
              <NavLink to={`/post/${item._id}`} state={{ post: item }} className="no-underline flex-1 flex flex-col">
                <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
                  <img
                    src={getOptimizedImageUrl(item.image?.url, { width: 500 })}
                    alt={item.caption || "Post image"}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                {/* Caption */}
                <div className="px-3 py-2.5">
                  <p className="text-xs sm:text-sm text-gray-700 line-clamp-2 mb-0 leading-snug">{item.caption}</p>
                </div>
              </NavLink>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PostCategories;
