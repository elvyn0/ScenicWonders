import { useContext, useEffect, useState } from "react";
import { Camera, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { AppContext } from "../../context/AppContext";
import { toast } from "react-hot-toast";

function Post() {
  const { api, user } = useContext(AppContext);
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!image) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [image]);

  // Submit function for create post
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      return toast.error("Please login first");
    }
    if (!image) {
      return toast.error("Please select an image to upload");
    }
    if (!caption.trim()) {
      return toast.error("Please add a description");
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("caption", caption.trim());
      formData.append("image", image);

      const response = await api.post("/api/post/add", formData);
      if (response.data.success) {
        toast.success(response.data.message);
        setCaption("");
        setImage(null);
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
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-600 mb-1">
            <Camera className="w-3.5 h-3.5" />
            <span>Share Moment</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mb-0">
            Create Post
          </h1>
          <p className="text-sm text-gray-500 mt-1 mb-0">
            Upload a travel photo and share the story behind it.
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-gray-100 rounded-3xl shadow-sm p-5 sm:p-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
            {/* Image Upload */}
            <div className="md:col-span-5">
              <div className="relative w-full max-w-[340px] mx-auto aspect-[4/5] rounded-2xl overflow-hidden border-2 border-dashed border-gray-200 bg-gray-50 hover:border-red-300 transition">
                <label
                  htmlFor="image"
                  className="w-full h-full flex flex-col justify-center items-center cursor-pointer text-center p-4"
                >
                  {!previewUrl ? (
                    <>
                      <span className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-3 shadow-sm">
                        <ImagePlus className="w-6 h-6" />
                      </span>
                      <p className="text-sm font-semibold text-gray-800 mb-1">Click to upload photo</p>
                      <p className="text-xs text-gray-400 mb-0">PNG, JPG, WEBP recommended</p>
                    </>
                  ) : (
                    <img className="w-full h-full object-cover" src={previewUrl} alt="Post preview" />
                  )}

                  <input
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setImage(file);
                    }}
                    type="file"
                    accept="image/*"
                    id="image"
                    hidden
                  />
                </label>

                {previewUrl && !uploading && (
                  <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2">
                    <label
                      htmlFor="image"
                      className="px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm text-xs font-semibold text-gray-800 shadow hover:bg-white cursor-pointer transition mb-0"
                    >
                      Change
                    </label>
                    <button
                      type="button"
                      onClick={() => setImage(null)}
                      aria-label="Remove selected image"
                      className="p-1.5 rounded-full bg-white/90 backdrop-blur-sm text-red-600 shadow hover:bg-red-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Form Fields */}
            <div className="md:col-span-7 flex flex-col h-full justify-between gap-5">
              <div>
                <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>

                <textarea
                  onChange={(e) => setCaption(e.target.value)}
                  value={caption}
                  disabled={uploading}
                  placeholder="Add a detailed description about this place, tips, or memories..."
                  id="description"
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-900 placeholder:text-gray-400 min-h-[180px] sm:min-h-[220px] resize-none focus:bg-white focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 disabled:opacity-60 transition"
                />
                <p className="text-xs text-gray-400 mt-1.5 mb-0 text-right">{caption.length} characters</p>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  disabled={uploading || (!image && !caption)}
                  onClick={() => {
                    setImage(null);
                    setCaption("");
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Clear
                </button>

                <button
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition flex items-center justify-center gap-2 active:scale-95"
                  type="submit"
                  disabled={uploading || !image || !caption.trim()}
                >
                  {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{uploading ? "Uploading..." : "Publish Post"}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Post;
