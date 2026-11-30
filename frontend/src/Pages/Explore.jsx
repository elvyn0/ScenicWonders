import { Compass } from "lucide-react";
import PlacesCategory from "../components/PlacesCategory";
import StoriesCategories from "../components/StoryFolder/StoriesCategories";
import PostCategories from "../components/PostFolder/PostCategories";

const Explore = () => {
  return (
    <div className="min-h-screen bg-gray-50/70 pb-12">
      {/* Top Explore Banner */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-600 mb-1">
              <Compass className="w-3.5 h-3.5" />
              <span>Discover</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mb-0">
              Explore Scenic Wonders
            </h1>
            <p className="text-sm text-gray-500 mt-1 mb-0">
              Browse destinations, read traveler stories, and see moments shared by the community.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#places"
              className="no-underline px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-900 hover:text-white transition"
            >
              Places
            </a>
            <a
              href="#stories"
              className="no-underline px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-900 hover:text-white transition"
            >
              Stories
            </a>
            <a
              href="#posts"
              className="no-underline px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-900 hover:text-white transition"
            >
              Posts
            </a>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-col gap-12 sm:gap-14">
        <section id="places" className="scroll-mt-6">
          <PlacesCategory />
        </section>
        <section id="stories" className="scroll-mt-6">
          <StoriesCategories />
        </section>
        <section id="posts" className="scroll-mt-6">
          <PostCategories />
        </section>
      </div>
    </div>
  );
};

export default Explore;
