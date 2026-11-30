import { ChevronLeft, ChevronRight, MessageCircleMore, Search } from "lucide-react";
import { useContext, useRef, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { toast } from "react-hot-toast";
import assets from "../../assets/assets";
import { getOptimizedImageUrl } from "../../utils/imageOptimizer";

function EmptyMessageState({ users = [], usersLoading = false, openingUserId = null, onSelectUser }) {
  const { user } = useContext(AppContext);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef(null);
  const scrollContainerRef = useRef(null);

  const hasConversations = users.some((item) => item.conversationId && item.hasMessages);
  const availableUsers = users.filter((item) => !(item.conversationId && item.hasMessages));

  const filteredUsers = availableUsers.filter((item) =>
    item.name?.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const scrollSideways = (direction) => {
    scrollContainerRef.current?.scrollBy({
      left: direction * 320,
      behavior: "smooth",
    });
  };

  return (
    <div className="flex flex-col w-full flex-1 min-w-0 md:h-full bg-gradient-to-b from-white via-gray-50/70 to-gray-100/60 md:overflow-hidden">
      {/* Intro Header */}
      <div
        className={`${
          hasConversations ? "hidden md:flex" : "flex"
        } flex-col items-center justify-center text-center px-4 sm:px-6 pt-5 pb-4 sm:pt-8 sm:pb-5 shrink-0`}
      >
        <div className="w-11 h-11 md:w-16 md:h-16 mx-auto mb-2.5 sm:mb-3 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center shadow-sm">
          <MessageCircleMore className="w-5 h-5 md:w-8 md:h-8 text-blue-600" />
        </div>

        <h2 className="text-base md:text-xl font-semibold text-gray-800 mb-0">Your messages</h2>

        <p className="text-gray-500 text-xs sm:text-sm mt-1 mb-3 sm:mb-4">Select a conversation to start chatting.</p>

        <button
          onClick={() => {
            if (!user) {
              toast.error("Please login first");
            } else {
              searchInputRef.current?.focus();
              toast("Pick a user below to start chatting 🫰");
            }
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-5 py-2 rounded-xl font-medium shadow-sm transition-all duration-200 hover:shadow active:scale-95"
        >
          Start Chat
        </button>
      </div>

      {/* Scrollable Users Grid */}
      {user && (
        <div
          className={`w-full max-w-5xl mx-auto px-4 md:px-8 pb-6 flex flex-col min-w-0 ${
            hasConversations ? "pt-4 md:pt-0" : ""
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-gray-700 mb-0">Discover Travelers</p>
                <span className="text-xs font-medium bg-gray-200/80 text-gray-600 px-2 py-0.5 rounded-full">
                  {filteredUsers.length}
                </span>
              </div>

              {filteredUsers.length > 0 && (
                <div className="flex sm:hidden items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Scroll left"
                    onClick={() => scrollSideways(-1)}
                    className="p-1.5 rounded-full bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 shadow-sm transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Scroll right"
                    onClick={() => scrollSideways(1)}
                    className="p-1.5 rounded-full bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 shadow-sm transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users..."
                  className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition"
                />
              </div>

              {filteredUsers.length > 0 && (
                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Scroll left"
                    onClick={() => scrollSideways(-1)}
                    className="p-1.5 rounded-full bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 shadow-sm transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Scroll right"
                    onClick={() => scrollSideways(1)}
                    className="p-1.5 rounded-full bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 shadow-sm transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div
            ref={scrollContainerRef}
            className="w-full min-w-0 overflow-x-auto overflow-y-hidden scroll-smooth snap-x snap-mandatory pb-3 overscroll-x-contain"
          >
            {usersLoading ? (
              <div className="flex flex-nowrap gap-3 sm:gap-4 w-max py-1 animate-pulse">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="w-[144px] sm:w-[168px] shrink-0 bg-white border border-gray-200/80 rounded-2xl p-4 flex flex-col items-center text-center shadow-sm"
                  >
                    <div className="w-16 h-16 rounded-full bg-gray-200" />
                    <div className="mt-3 h-4 w-24 bg-gray-200 rounded mb-2" />
                    <div className="h-6 w-20 bg-gray-100 rounded-full" />
                  </div>
                ))}
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-sm text-gray-400 text-center px-4">
                {availableUsers.length === 0
                  ? "All users are already in your conversations."
                  : "No users found."}
              </div>
            ) : (
              <div className="flex flex-nowrap gap-3 sm:gap-4 w-max py-1">
                {filteredUsers.map((item) => {
                  const picUrl = typeof item.profilePic === "string" ? item.profilePic : item.profilePic?.url;
                  const isOpening = openingUserId === item._id;

                  return (
                    <div
                      key={item._id}
                      onClick={() => onSelectUser?.(item)}
                      className={`w-[144px] sm:w-[168px] shrink-0 snap-start group bg-white border border-gray-200/80 rounded-2xl p-3.5 sm:p-4 flex flex-col items-center text-center shadow-sm hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer ${
                        isOpening ? "opacity-70 pointer-events-none" : ""
                      }`}
                    >
                      <img
                        src={
                          getOptimizedImageUrl(picUrl, { width: 120, height: 120, crop: "fill" }) ||
                          assets.profile_icon
                        }
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = assets.profile_icon;
                        }}
                        className="w-16 h-16 rounded-full object-cover bg-gray-100 ring-2 ring-gray-100 group-hover:ring-blue-400 transition-all duration-200"
                      />

                      <p className="mt-3 font-semibold text-sm text-gray-800 truncate w-full mb-1 group-hover:text-blue-700 transition-colors">
                        {item.name}
                      </p>

                      <span className="text-xs font-medium px-3 py-1 rounded-full transition-colors bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white">
                        {isOpening ? "Opening..." : "Message"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default EmptyMessageState;
