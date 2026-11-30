import { useContext, useState } from "react";
import { Loader2, PenSquare } from "lucide-react";
import { AppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

function StoriesPost() {
  const { api, user } = useContext(AppContext);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [uploading, setUploading] = useState(false);

  // Handle Submit for create story
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      return toast.error("Please login first");
    }
    if (!title.trim() || !content.trim()) {
      return toast.error("Headline and story content are required");
    }

    try {
      setUploading(true);

      const response = await api.post("/api/story/add", {
        title: title.trim(),
        content: content.trim(),
      });
      if (response.data.success) {
        toast.success(response.data.message);
        setTitle("");
        setContent("");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/70 py-6 sm:py-10 px-4 sm:px-6 pb-20 md:pb-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-600 mb-1">
            <PenSquare className="w-3.5 h-3.5" />
            <span>Journal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mb-0">
            Write a Story
          </h1>
          <p className="text-sm text-gray-500 mt-1 mb-0">
            Turn your travel experiences and tips into stories for the community.
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-gray-100 rounded-3xl shadow-sm p-5 sm:p-8 space-y-5"
        >
          {/* Headline */}
          <div>
            <label htmlFor="story-headline" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Headline
            </label>
            <input
              id="story-headline"
              onChange={(e) => setTitle(e.target.value)}
              type="text"
              disabled={uploading}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 disabled:opacity-60 transition"
              placeholder="Give your story a catchy headline..."
              value={title}
            />
          </div>

          {/* Content */}
          <div>
            <label htmlFor="story-content" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Write Ups
            </label>
            <textarea
              id="story-content"
              onChange={(e) => setContent(e.target.value)}
              value={content}
              disabled={uploading}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-900 placeholder:text-gray-400 min-h-[200px] sm:min-h-[240px] resize-none focus:bg-white focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 disabled:opacity-60 transition"
              placeholder="Share your stories, itineraries, and tips here..."
            />
            <p className="text-xs text-gray-400 mt-1.5 mb-0 text-right">{content.length} characters</p>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-gray-100">
            <button
              type="button"
              disabled={uploading || (!title && !content)}
              onClick={() => {
                setTitle("");
                setContent("");
              }}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              Clear
            </button>

            <button
              className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition flex items-center justify-center gap-2 active:scale-95"
              type="submit"
              disabled={uploading || !title.trim() || !content.trim()}
            >
              {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{uploading ? "Publishing..." : "Publish Story"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StoriesPost;
