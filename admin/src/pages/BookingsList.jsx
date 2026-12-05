import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { CalendarCheck2, Search, RefreshCw, MapPin, BedDouble } from "lucide-react";
import api from "../api/axios";

function BookingsList() {
  const [active, setActive] = useState("Confirmed");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchList = useCallback(async (showToast = false) => {
    try {
      setLoading(true);
      const response = await api.get("/api/bookings/allBooking");

      if (response.data.success) {
        setList(response.data.bookings || []);
        if (showToast) toast.success("Bookings refreshed");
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

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const formatDate = (date) => {
    if (!date) return "—";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "—";
    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatINR = (val) => `₹${Number(val || 0).toLocaleString("en-IN")}`;

  const counts = useMemo(() => {
    return list.reduce(
      (acc, item) => {
        if (item.bookingStatus === "Confirmed") acc.Confirmed += 1;
        else if (item.bookingStatus === "Cancelled") acc.Cancelled += 1;
        return acc;
      },
      { Confirmed: 0, Cancelled: 0 }
    );
  }, [list]);

  const filteredList = useMemo(() => {
    const query = search.trim().toLowerCase();
    return list.filter((item) => {
      if (item.bookingStatus !== active) return false;
      if (!query) return true;
      const guestName = item.user?.name?.toLowerCase() || "";
      const hotelName = (item.hotel?.name || item.name || "").toLowerCase();
      const location = (item.location || "").toLowerCase();
      return guestName.includes(query) || hotelName.includes(query) || location.includes(query);
    });
  }, [list, active, search]);

  const tabs = [
    {
      label: "Confirmed",
      activeClass: "bg-blue-600 text-white shadow-xs",
      badgeActive: "bg-white/20 text-white",
    },
    {
      label: "Cancelled",
      activeClass: "bg-rose-600 text-white shadow-xs",
      badgeActive: "bg-white/20 text-white",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Bookings List</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track guest reservations, stay dates, room counts, and booking status
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchList(true)}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Tabs & Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200/80 shadow-xs self-start">
          {tabs.map((tab) => {
            const isActive = active === tab.label;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setActive(tab.label)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive ? tab.activeClass : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-bold tabular-nums ${
                    isActive ? tab.badgeActive : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {counts[tab.label]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by guest, hotel, or location..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
          />
        </div>
      </div>

      {/* Bookings Table / Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Desktop Table Header */}
        <div className="hidden md:grid grid-cols-[1.1fr_1.3fr_1.6fr_1.1fr_1.9fr_0.7fr_1fr] items-center gap-4 px-6 py-3.5 bg-slate-50 border-b border-slate-200/80 text-xs font-bold uppercase tracking-wider text-slate-500">
          <span>Booked</span>
          <span>Guest</span>
          <span>Hotel</span>
          <span>Location</span>
          <span>Stay Dates</span>
          <span className="text-center">Rooms</span>
          <span className="text-right">Total</span>
        </div>

        {loading ? (
          <div className="divide-y divide-slate-100">
            {[...Array(5)].map((_, idx) => (
              <div key={idx} className="p-4 sm:px-6 flex items-center justify-between gap-4 animate-pulse">
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-44 bg-slate-200 rounded" />
                  <div className="h-3 w-32 bg-slate-100 rounded" />
                </div>
                <div className="h-5 w-24 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-14 px-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <CalendarCheck2 className="w-6 h-6" />
            </div>
            <p className="text-base font-bold text-slate-800">No {active.toLowerCase()} bookings found</p>
            <p className="text-sm text-slate-500 mt-1">
              {search ? "Try adjusting your search query." : `There are currently no ${active.toLowerCase()} reservations.`}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredList.map((item) => {
              const guestName = item.user?.name || "Guest";
              const hotelName = item.hotel?.name || item.name || "Property";

              return (
                <div
                  key={item._id}
                  className="p-4 md:px-6 md:py-4 hover:bg-slate-50/80 transition-colors duration-150 md:grid md:grid-cols-[1.1fr_1.3fr_1.6fr_1.1fr_1.9fr_0.7fr_1fr] md:items-center md:gap-4"
                >
                  {/* Mobile Card Layout */}
                  <div className="md:hidden space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-900">{guestName}</p>
                        <p className="text-sm font-medium text-slate-700">{hotelName}</p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          item.bookingStatus === "Confirmed"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {item.bookingStatus}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {item.location || "—"}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <BedDouble className="w-3.5 h-3.5" />
                        {item.numberOfRooms} {item.numberOfRooms === 1 ? "Room" : "Rooms"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                      <span className="text-slate-600 tabular-nums">
                        {formatDate(item.checkInDate)} → {formatDate(item.checkOutDate)}
                      </span>
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(item.totalPrice)}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 tabular-nums">Booked on {formatDate(item.bookedAt)}</p>
                  </div>

                  {/* Desktop Row Layout */}
                  <p className="hidden md:block text-xs font-medium text-slate-500 tabular-nums">
                    {formatDate(item.bookedAt)}
                  </p>
                  <p className="hidden md:block text-sm font-semibold text-slate-800 truncate">{guestName}</p>
                  <p className="hidden md:block text-sm font-semibold text-slate-900 truncate">{hotelName}</p>
                  <p className="hidden md:block text-sm text-slate-600 truncate">{item.location || "—"}</p>
                  <p className="hidden md:block text-xs font-medium text-slate-600 tabular-nums">
                    {formatDate(item.checkInDate)} → {formatDate(item.checkOutDate)}
                  </p>
                  <div className="hidden md:flex justify-center">
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold tabular-nums">
                      {item.numberOfRooms}
                    </span>
                  </div>
                  <p className="hidden md:block text-right text-sm font-bold text-slate-900 tabular-nums">
                    {formatINR(item.totalPrice)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingsList;
