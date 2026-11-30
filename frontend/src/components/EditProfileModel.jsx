import { useContext, useEffect, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import assets from "../assets/assets";
import { AppContext } from "../context/AppContext";
import toast from "react-hot-toast";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";

function EditProfileModel({ setShowEdit, profile, setProfile }) {
  const { api, setUser } = useContext(AppContext);
  const [profilePic, setProfilePic] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [name, setName] = useState("");
  const [updating, setUpdating] = useState(false);

  // Create and clean up local object URL when selecting a new image
  useEffect(() => {
    if (!profilePic) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(profilePic);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [profilePic]);

  // Close modal with Escape key when not updating
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !updating) {
        setShowEdit(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [updating, setShowEdit]);

  const hasChanges = Boolean(name.trim() || profilePic);

  const existingPicUrl =
    getOptimizedImageUrl(profile?.profilePic?.url, { width: 250, height: 250, crop: "fill" }) ||
    assets.upLoad;

  // Handling submit for edit profile
  const handelSubmit = async (e) => {
    e.preventDefault();

    if (!hasChanges) {
      return toast("Make a change to update your profile");
    }

    try {
      setUpdating(true);

      const formData = new FormData();
      if (name.trim()) {
        formData.append("name", name.trim());
      }
      if (profilePic) {
        formData.append("profilePic", profilePic);
      }

      const response = await api.put("/api/user/update-profile", formData);

      if (response.data.success) {
        setProfile(response.data.updatedUser);
        setUser(response.data.updatedUser);
        toast.success("Profile Updated");
        setName("");
        setProfilePic(null);
        setShowEdit(false);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div
      onClick={() => !updating && setShowEdit(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-opacity duration-200 cursor-default"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-2xl border border-gray-100 transition-all duration-200"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="text-left">
            <h2 id="edit-profile-title" className="text-lg font-bold text-gray-900 mb-0">
              Edit Profile
            </h2>
            <p className="text-xs text-gray-500 mt-0.5 mb-0">Update your photo and display name</p>
          </div>
          <button
            type="button"
            disabled={updating}
            aria-label="Close modal"
            onClick={() => setShowEdit(false)}
            className="p-2 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handelSubmit} className="mt-5 space-y-5">
          {/* Update Profile pic */}
          <div className="flex flex-col items-center">
            <label
              htmlFor="updateProfilePic"
              className="relative group cursor-pointer rounded-full focus-within:ring-2 focus-within:ring-blue-500"
            >
              <img
                src={previewUrl || existingPicUrl}
                alt={profile?.name || "Profile preview"}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = assets.upLoad;
                }}
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover bg-gray-100 border-4 border-white shadow-md ring-1 ring-gray-200 group-hover:brightness-90 transition-all duration-200"
              />
              <span className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-md ring-2 ring-white group-hover:scale-105 group-hover:bg-blue-600 transition-all duration-200">
                <Camera className="w-4 h-4" />
              </span>
            </label>

            <input
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setProfilePic(file);
              }}
              type="file"
              accept="image/*"
              id="updateProfilePic"
              hidden
            />

            <div className="mt-2.5 flex items-center gap-3 text-xs">
              <label
                htmlFor="updateProfilePic"
                className="font-medium text-blue-600 hover:text-blue-700 cursor-pointer transition mb-0"
              >
                {profilePic ? "Choose another photo" : "Change profile photo"}
              </label>
              {profilePic && (
                <button
                  type="button"
                  onClick={() => setProfilePic(null)}
                  className="text-gray-500 hover:text-red-600 font-medium transition"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          {/* Update user name */}
          <div className="text-left">
            <label htmlFor="edit-username" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Display Name
            </label>
            <input
              id="edit-username"
              onChange={(e) => setName(e.target.value)}
              value={name}
              disabled={updating}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60 transition"
              type="text"
              placeholder={profile?.name || "Enter your name"}
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-gray-100">
            <button
              type="button"
              disabled={updating}
              onClick={() => setShowEdit(false)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updating || !hasChanges}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition flex items-center justify-center gap-2 active:scale-95"
            >
              {updating && <Loader2 className="w-4 h-4 animate-spin" />}
              {updating ? "Updating..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProfileModel;
