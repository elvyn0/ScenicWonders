import { useContext, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { GoHome } from "react-icons/go";
import { MdOutlineExplore } from "react-icons/md";
import { IoAddOutline } from "react-icons/io5";
import { LuMessageCircleMore } from "react-icons/lu";
import { RiCameraAiLine } from "react-icons/ri";
import { FaRegPenToSquare } from "react-icons/fa6";
import { X } from "lucide-react";
import { AppContext } from "../../context/AppContext";

function SideBar() {
  const { unreadConversationsCount } = useContext(AppContext);
  const [showPopup, setShowPopup] = useState(false);
  const navigate = useNavigate();

  // for story or post
  const handleSelect = (type) => {
    setShowPopup(false);

    if (type === "post") navigate("/post");
    if (type === "stories") navigate("/storiesPost");
  };

  return (
    <div>
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 md:top-0 left-0 w-full md:w-16 h-16 md:h-full border-t md:border-t-0 md:border-r border-gray-200 flex md:flex-col justify-around md:justify-center items-center bg-white/95 backdrop-blur-md z-50 px-2 md:px-0"
      >
        <div className="flex w-full md:w-auto justify-around md:flex-col md:gap-8 items-center">
          {/* Home */}
          <NavLink
            to="/"
            aria-label="Home"
            className="p-2 rounded-xl bg-gray-100 text-gray-800 hover:bg-gray-200 transition-all duration-200"
          >
            <GoHome className="isActive size-6" />
          </NavLink>

          {/* Explore */}
          <NavLink
            to="/explore"
            aria-label="Explore"
            className="p-2 rounded-xl text-gray-800 bg-gray-100 hover:bg-gray-200 transition-all duration-200"
          >
            <MdOutlineExplore className="isActive size-6" />
          </NavLink>

          {/* Post && story */}
          <button
            type="button"
            aria-label="Create post or story"
            onClick={() => setShowPopup(true)}
            className="p-1.5 rounded-xl bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-200 transition-all duration-200"
          >
            <IoAddOutline className="isActive size-7" />
          </button>

          {/* Messages */}
          <NavLink
            to="/message"
            aria-label="Messages"
            className="relative p-2 rounded-xl bg-gray-100 text-gray-800 hover:bg-gray-200 transition-all duration-200"
          >
            {Number(unreadConversationsCount) > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex min-w-[18px] h-[18px] px-1 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                {unreadConversationsCount > 99 ? "99+" : unreadConversationsCount}
              </span>
            )}
            <LuMessageCircleMore className="isActive size-6" />
          </NavLink>
        </div>
      </nav>

      {/* Popup for Post and Writeup's */}
      {showPopup && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-all"
          onClick={() => setShowPopup(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-modal-title"
            className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md p-5 sm:p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 id="create-modal-title" className="text-lg font-bold text-gray-900 mb-0">
                Create
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition"
                onClick={() => setShowPopup(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Post Option */}
              <button
                type="button"
                onClick={() => handleSelect("post")}
                className="w-full flex items-center gap-3.5 text-left cursor-pointer hover:bg-gray-50 border border-gray-100 p-3 rounded-xl transition"
              >
                <span className="w-12 h-12 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <RiCameraAiLine className="w-6 h-6" />
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-base text-gray-900 mb-0.5">Post</p>
                  <p className="text-xs sm:text-sm text-gray-500 mb-0">Turn your travels into timeless snaps</p>
                </div>
              </button>

              {/* Stories Option */}
              <button
                type="button"
                onClick={() => handleSelect("stories")}
                className="w-full flex items-center gap-3.5 text-left cursor-pointer hover:bg-gray-50 border border-gray-100 p-3 rounded-xl transition"
              >
                <span className="w-12 h-12 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <FaRegPenToSquare className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-base text-gray-900 mb-0.5">Stories</p>
                  <p className="text-xs sm:text-sm text-gray-500 mb-0">
                    Write it down — the world wants to feel your journey
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SideBar;
