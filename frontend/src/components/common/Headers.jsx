import { LogOut, Star, User } from "lucide-react";
import assets from "../../assets/assets";
import { useContext, useEffect, useRef, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { toast } from "react-hot-toast";
import { getOptimizedImageUrl } from "../../utils/imageOptimizer";

// --- Header Component --- //
// This component displays the top navigation bar
const Header = ({ onLoginClick, onLogout }) => {
  const { navigate, user } = useContext(AppContext);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!showDropdown) return;

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === "Escape") setShowDropdown(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showDropdown]);

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-gray-100 bg-white/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5">
      {/* Logo */}
      <button
        type="button"
        onClick={() => navigate("/")}
        className="flex items-center gap-2.5 bg-transparent border-0 p-0 text-left cursor-pointer group"
      >
        <img
          src={assets.sw_logo}
          alt="Scenic Wonders"
          className="size-9 sm:size-10 rounded-xl object-cover shadow-sm ring-1 ring-gray-200/70 group-hover:scale-105 transition-transform duration-200"
        />
        <span className="font-bold text-base sm:text-lg tracking-tight text-gray-900">Scenic Wonders</span>
      </button>

      {/* Icons & Login Button */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Bookings Icon */}
        <button
          type="button"
          onClick={() =>
            !user
              ? toast("Please login to view your Bookings", {
                  icon: "⚠️",
                  style: {
                    background: "#FEF3C7",
                    color: "#92400E",
                    fontSize: "15px",
                    fontWeight: "600",
                  },
                })
              : navigate("/myBookings")
          }
          aria-label="bookings"
          className="icon-btn p-2 rounded-full text-gray-600 hover:bg-amber-50 hover:text-amber-500 transition-colors"
        >
          <Star className="w-5 h-5" />
          <span className="tooltip">Bookings</span>
        </button>

        {/* Sign In Button and profile drop down  */}
        {!user ? (
          <button
            type="button"
            onClick={onLoginClick}
            className="flex items-center gap-1.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white px-3.5 sm:px-4 py-2 text-xs md:text-sm font-semibold shadow-sm transition active:scale-95"
          >
            <User className="size-4" />
            <span className="hidden sm:inline">Sign In</span>
          </button>
        ) : (
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-label="Account menu"
              aria-expanded={showDropdown}
              onClick={() => setShowDropdown((prev) => !prev)}
              className="flex items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition"
            >
              <img
                src={
                  getOptimizedImageUrl(user.profilePic?.url, { width: 80, height: 80, crop: "fill" }) ||
                  assets.profile_icon
                }
                alt={user.name || "Profile"}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = assets.profile_icon;
                }}
                className={
                  user.profilePic?.url
                    ? "size-8 rounded-full object-cover border border-gray-200 hover:ring-2 hover:ring-gray-300 transition"
                    : "w-5 rounded-full hover:opacity-80 transition"
                }
              />
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-lg ring-1 ring-black/5 py-1.5 z-50 overflow-hidden">
                {user.name && (
                  <div className="px-3.5 py-2 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-900 truncate mb-0">{user.name}</p>
                    {user.email && <p className="text-xs text-gray-400 truncate mb-0">{user.email}</p>}
                  </div>
                )}

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      navigate(`/profile/${user._id || user.id}`);
                      setShowDropdown(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition text-left"
                  >
                    <User className="w-4 h-4 text-gray-500 shrink-0" />
                    <span>Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      setShowDropdown(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition text-left"
                  >
                    <LogOut className="w-4 h-4 text-red-500 shrink-0" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
