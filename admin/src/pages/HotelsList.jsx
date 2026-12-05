import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Trash2, Search, MapPin, Plus, Sparkles, Loader2, Building2 } from "lucide-react";
import api from "../api/axios";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";

function HotelsList() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [search, setSearch] = useState("");
  const [dealsOnly, setDealsOnly] = useState(false);

  const fetchList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/hotels/list");
      if (response.data.success) {
        setList(response.data.hotels || []);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  const removeHotel = async (hotelId) => {
    try {
      setDeletingId(hotelId);
      const response = await api.delete(`/api/hotels/delete/${hotelId}`);
      if (response.data.success) {
        toast.success(response.data.message);
        setConfirmId(null);
        setList((prev) => prev.filter((item) => item._id !== hotelId));
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const filteredList = useMemo(() => {
    const query = search.trim().toLowerCase();
    return list.filter((item) => {
      if (dealsOnly && !item.weekendDeals) return false;
      if (!query) return true;
      return (
        item.name?.toLowerCase().includes(query) ||
        item.location?.toLowerCase().includes(query)
      );
    });
  }, [list, search, dealsOnly]);

  const formatINR = (val) => `₹${Number(val || 0).toLocaleString("en-IN")}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Hotels List</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200/80 text-slate-700 tabular-nums">
              {list.length}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">Manage properties, nightly rates, and room inventory</p>
        </div>

        <Link
          to="/addhotel"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold shadow-xs transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          <span>Add Hotel</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by hotel name or location..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
          />
        </div>

        <button
          type="button"
          onClick={() => setDealsOnly((prev) => !prev)}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
            dealsOnly
              ? "bg-amber-50 border-amber-300 text-amber-800"
              : "bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Weekend Deals Only</span>
        </button>
      </div>

      {/* Table / Cards Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Desktop Header */}
        <div className="hidden md:grid grid-cols-[96px_2.2fr_1.2fr_0.9fr_1fr_170px] items-center gap-4 px-6 py-3.5 bg-slate-50 border-b border-slate-200/80 text-xs font-bold uppercase tracking-wider text-slate-500">
          <span>Photo</span>
          <span>Property</span>
          <span>Location</span>
          <span className="text-center">Rooms</span>
          <span className="text-right">Price / Night</span>
          <span className="text-right">Action</span>
        </div>

        {loading ? (
          <div className="divide-y divide-slate-100">
            {[...Array(5)].map((_, idx) => (
              <div key={idx} className="p-4 sm:px-6 flex items-center gap-4 animate-pulse">
                <div className="w-20 h-14 rounded-xl bg-slate-200 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 bg-slate-200 rounded" />
                  <div className="h-3 w-28 bg-slate-100 rounded" />
                </div>
                <div className="h-8 w-20 bg-slate-200 rounded-lg hidden sm:block" />
              </div>
            ))}
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-14 px-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Building2 className="w-6 h-6" />
            </div>
            <p className="text-base font-bold text-slate-800">No hotels found</p>
            <p className="text-sm text-slate-500 mt-1">
              {search || dealsOnly
                ? "Try clearing your search or filter criteria."
                : "Get started by adding your first hotel property."}
            </p>
            {(search || dealsOnly) && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setDealsOnly(false);
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredList.map((item) => {
              const isConfirming = confirmId === item._id;
              const isDeleting = deletingId === item._id;

              return (
                <div
                  key={item._id}
                  className="p-4 md:px-6 md:py-4 hover:bg-slate-50/80 transition-colors duration-150 md:grid md:grid-cols-[96px_2.2fr_1.2fr_0.9fr_1fr_170px] md:items-center md:gap-4"
                >
                  {/* Image */}
                  <img
                    className="w-full h-44 md:w-22 md:h-14 object-cover rounded-xl bg-slate-100 ring-1 ring-slate-200/70"
                    src={getOptimizedImageUrl(item.hotelImage?.url, { width: 300 })}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                  />

                  {/* Name + badges */}
                  <div className="mt-3 md:mt-0 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-slate-900 text-base md:text-sm truncate">{item.name}</p>
                      {item.weekendDeals && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                          <Sparkles className="w-3 h-3" />
                          Deal
                        </span>
                      )}
                    </div>
                    <p className="flex items-center gap-1 text-xs text-slate-500 mt-1 md:hidden">
                      <MapPin className="w-3.5 h-3.5" />
                      {item.location}
                    </p>
                  </div>

                  {/* Desktop Location */}
                  <p className="hidden md:flex items-center gap-1.5 text-sm text-slate-600 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </p>

                  {/* Desktop Rooms */}
                  <p className="hidden md:block text-center text-sm font-semibold text-slate-700 tabular-nums">
                    {item.totalRooms}
                  </p>

                  {/* Desktop Price */}
                  <p className="hidden md:block text-right text-sm font-bold text-slate-900 tabular-nums">
                    {formatINR(item.pricePerNight)}
                  </p>

                  {/* Mobile Stats */}
                  <div className="md:hidden flex items-center justify-between mt-3 pt-3 border-t border-slate-100 text-sm">
                    <div className="flex items-center gap-4 text-slate-600">
                      <span>
                        Rooms: <strong className="text-slate-900 tabular-nums">{item.totalRooms}</strong>
                      </span>
                      <span>
                        Price: <strong className="text-slate-900 tabular-nums">{formatINR(item.pricePerNight)}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 mt-3 md:mt-0">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setConfirmId(null)}
                          disabled={isDeleting}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => removeHotel(item._id)}
                          disabled={isDeleting}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          <span>Confirm</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmId(item._id)}
                        disabled={deletingId !== null}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-semibold transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default HotelsList;
