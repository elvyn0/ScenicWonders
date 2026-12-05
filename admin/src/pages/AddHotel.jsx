import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { UploadCloud, X, Sparkles, Loader2, MapPin, BedDouble, IndianRupee } from "lucide-react";
import { assets } from "../assets/assets";
import api from "../api/axios";

function ImageUploadSlot({ id, label, requiredTag, file, onSelect, onRemove }) {
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
        <span>{label}</span>
        {requiredTag && <span className="text-[11px] font-medium text-slate-400">{requiredTag}</span>}
      </div>

      <div className="relative group aspect-4/3 rounded-xl border-2 border-dashed border-slate-200 hover:border-slate-400 bg-slate-50/70 overflow-hidden transition-colors duration-200">
        <label
          htmlFor={id}
          className="w-full h-full flex flex-col items-center justify-center cursor-pointer"
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-3 text-center">
              <img
                src={assets.uploadImg}
                alt="Upload placeholder"
                className="w-10 h-10 object-contain opacity-65 group-hover:scale-105 transition-transform duration-200 mb-1.5"
              />
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                <UploadCloud className="w-3.5 h-3.5" />
                Choose image
              </span>
            </div>
          )}
          <input
            id={id}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              if (selected) onSelect(selected);
              e.target.value = "";
            }}
            hidden
          />
        </label>

        {previewUrl && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${label}`}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/80 hover:bg-rose-600 text-white flex items-center justify-center shadow-sm transition-colors duration-150 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

function AddHotel({ token }) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [hotelImage, setHotelImage] = useState(null);
  const [roomImage1, setRoomImage1] = useState(null);
  const [roomImage2, setRoomImage2] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [pricePerNight, setPricePerNight] = useState("");
  const [totalRooms, setTotalRooms] = useState("");
  const [location, setLocation] = useState("");
  const [weekendDeals, setWeekendDeals] = useState(false);

  const resetForm = () => {
    setName("");
    setDescription("");
    setLocation("");
    setPricePerNight("");
    setTotalRooms("");
    setHotelImage(null);
    setRoomImage1(null);
    setRoomImage2(null);
    setWeekendDeals(false);
  };

  const submitHandler = async (event) => {
    event.preventDefault();
    try {
      setUploading(true);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("description", description.trim());
      formData.append("pricePerNight", Number(pricePerNight));
      formData.append("totalRooms", Number(totalRooms));
      formData.append("location", location.trim());
      formData.append("weekendDeals", String(weekendDeals));

      if (hotelImage) formData.append("hotelImage", hotelImage);
      if (roomImage1) formData.append("roomImage1", roomImage1);
      if (roomImage2) formData.append("roomImage2", roomImage2);

      const response = await api.post("/api/hotels/create", formData, {
        headers: token ? { token } : undefined,
        onUploadProgress: (progressEvent) => {
          if (!progressEvent.total) return;
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        },
      });

      if (response.data.success) {
        toast.success(response.data.message);
        resetForm();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all duration-150";

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 animate-fade-up">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Add Hotel</h1>
        <p className="text-sm text-slate-500 mt-1">
          Create a new property listing with gallery images, pricing, and room inventory.
        </p>
      </div>

      <form
        onSubmit={submitHandler}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-8 space-y-6"
      >
        {/* Image upload section */}
        <div>
          <div className="mb-3">
            <h2 className="text-sm font-bold text-slate-800">Property Images</h2>
            <p className="text-xs text-slate-500">Upload a main exterior photo and optional room previews</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ImageUploadSlot
              id="hotelImage"
              label="Main Cover"
              requiredTag="Primary"
              file={hotelImage}
              onSelect={setHotelImage}
              onRemove={() => setHotelImage(null)}
            />
            <ImageUploadSlot
              id="roomImage1"
              label="Room Photo 1"
              requiredTag="Optional"
              file={roomImage1}
              onSelect={setRoomImage1}
              onRemove={() => setRoomImage1(null)}
            />
            <ImageUploadSlot
              id="roomImage2"
              label="Room Photo 2"
              requiredTag="Optional"
              file={roomImage2}
              onSelect={setRoomImage2}
              onRemove={() => setRoomImage2(null)}
            />
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Hotel details */}
        <div className="space-y-4">
          <div>
            <label htmlFor="hotelName" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Hotel Name
            </label>
            <input
              id="hotelName"
              onChange={(e) => setName(e.target.value)}
              value={name}
              className={inputClass}
              required
              type="text"
              placeholder="e.g., Hotel Starlight Retreat"
            />
          </div>

          <div>
            <label htmlFor="hotelDescription" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              id="hotelDescription"
              onChange={(e) => setDescription(e.target.value)}
              value={description}
              rows={3}
              className={inputClass}
              required
              placeholder="Describe amenities, scenery, and nearby attractions..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="hotelLocation" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="hotelLocation"
                  onChange={(e) => setLocation(e.target.value)}
                  value={location}
                  className={`${inputClass} pl-9`}
                  required
                  type="text"
                  placeholder="e.g., Kerala"
                />
              </div>
            </div>

            <div>
              <label htmlFor="totalRooms" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Total Rooms
              </label>
              <div className="relative">
                <BedDouble className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="totalRooms"
                  onChange={(e) => setTotalRooms(e.target.value)}
                  value={totalRooms}
                  className={`${inputClass} pl-9 tabular-nums`}
                  required
                  min="1"
                  type="number"
                  placeholder="e.g., 25"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pricePerNight" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Price per Night
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="pricePerNight"
                  onChange={(e) => setPricePerNight(e.target.value)}
                  value={pricePerNight}
                  className={`${inputClass} pl-9 tabular-nums`}
                  required
                  min="1"
                  type="number"
                  placeholder="e.g., 3500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Weekend deal toggle */}
        <label
          htmlFor="weekendDeals"
          className={`flex items-center justify-between gap-4 p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
            weekendDeals
              ? "bg-amber-50/70 border-amber-300"
              : "bg-slate-50/80 border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                weekendDeals ? "bg-amber-500 text-white" : "bg-slate-200 text-slate-600"
              }`}
            >
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Feature as Weekend Deal</p>
              <p className="text-xs text-slate-500">Highlight this property in weekend promotions</p>
            </div>
          </div>

          <input
            id="weekendDeals"
            type="checkbox"
            checked={weekendDeals}
            onChange={() => setWeekendDeals((prev) => !prev)}
            className="w-5 h-5 accent-amber-600 rounded cursor-pointer"
          />
        </label>

        {/* Upload progress */}
        {uploading && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Uploading property...</span>
              <span className="tabular-nums">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-slate-900 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={resetForm}
            disabled={uploading}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer disabled:opacity-50"
          >
            Clear
          </button>
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white text-sm font-semibold shadow-xs transition-all duration-200 cursor-pointer disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
            {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{uploading ? "Uploading..." : "Publish Hotel"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddHotel;
