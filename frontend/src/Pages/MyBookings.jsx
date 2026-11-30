import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { toast } from "react-hot-toast";
import assets from "../assets/assets";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";
import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  Loader2,
  MapPin,
  Trash2,
  Users,
} from "lucide-react";

function MyBookings() {
  const { api, currency } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("All");

  // Fetching Booking details //
  const fetchBookings = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError(null);

      const response = await api.get("/api/bookings/myBookings");

      if (response.data.success) {
        setBookings(response.data.myBookings || []);
        setError(null);
      } else {
        toast.error(response.data.message);
        if (!silent) setError("Failed to load data");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Something went wrong");
      if (!silent) setError("Server not responding...");
    } finally {
      setLoading(false);
    }
  };

  // Handling cancel bookings
  const handlingCancelBooking = async (id) => {
    if (actionId) return;
    try {
      setActionId(id);
      const response = await api.patch(`/api/bookings/cancelBooking/${id}`, {});

      if (response.data.success) {
        toast.success(response.data.message);
        toast("Your amount will be refunded within 3 working days.");
        await fetchBookings(true);
      } else {
        toast.error(response.data.message);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setActionId(null);
    }
  };

  // Handling Delete booking
  const handleDeleteBooking = async (id) => {
    if (actionId) return;
    try {
      setActionId(id);
      const response = await api.delete(`/api/bookings/delete-booking/${id}`);

      if (response.data.success) {
        toast.success(response.data.message);
        setBookings((prev) => prev.filter((item) => item._id !== id));
      } else {
        toast.error(response.data.message);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setActionId(null);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter((item) =>
    filter === "All" ? true : item.bookingStatus === filter,
  );

  // Handling error state //
  if (error && bookings.length === 0)
    return (
      <div className="min-h-screen bg-gray-50/70 flex items-center justify-center px-4">
        <div className="text-center text-base text-red-600 font-semibold py-16">
          <p className="mb-3">{error}</p>
          <button
            type="button"
            onClick={() => fetchBookings()}
            className="px-4 py-2 rounded-full bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50/70 pb-20 md:pb-12">
      {/* Top Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              to="/"
              className="no-underline inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 mb-2 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mb-0">
                My Bookings
              </h1>
              {!loading && (
                <span className="text-xs font-semibold bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-full">
                  {bookings.length}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-1 mb-0">
              View your hotel reservations, check-in passes, and booking status.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {["All", "Confirmed", "Cancelled"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition ${
                  filter === tab
                    ? "bg-gray-900 text-white shadow-sm"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
        {loading ? (
          <div className="space-y-5 animate-pulse">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-gray-100 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row gap-5"
              >
                <div className="w-full sm:w-44 h-36 rounded-2xl bg-gray-200 shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 w-48 bg-gray-200 rounded" />
                  <div className="h-4 w-32 bg-gray-100 rounded" />
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="h-4 bg-gray-100 rounded" />
                    <div className="h-4 bg-gray-100 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-3xl py-14 px-6 text-center shadow-sm">
            <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
              <CalendarCheck className="w-7 h-7" />
            </div>
            <p className="text-base font-semibold text-gray-800 mb-1">
              {bookings.length === 0 ? "No bookings yet" : `No ${filter.toLowerCase()} bookings`}
            </p>
            <p className="text-sm text-gray-500 mb-5">
              {bookings.length === 0
                ? "Find your next stay and your reservations will appear here."
                : "Try switching the status filter above."}
            </p>
            <Link
              to="/hotels-bookings"
              className="no-underline inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm transition"
            >
              Browse Hotels
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {filteredBookings.map((item) => {
              const isConfirmed = item.bookingStatus === "Confirmed";
              const isBusy = actionId === item._id;
              const hotelImageUrl =
                getOptimizedImageUrl(item.hotel?.hotelImage?.url, { width: 400 }) || assets.sw_logo;

              return (
                <div
                  key={item._id}
                  className="bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* Top Section */}
                  <div className="p-5 sm:p-6 flex flex-col lg:flex-row gap-5 justify-between">
                    <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 flex-1 min-w-0">
                      <Link to={`/hotels/hotel/${item.hotel?._id}`} className="w-full sm:w-44 shrink-0 block">
                        <img
                          src={hotelImageUrl}
                          alt={item.hotel?.name || "Hotel"}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = assets.sw_logo;
                          }}
                          className="w-full h-40 sm:h-36 object-cover rounded-2xl bg-gray-100 border border-gray-100"
                        />
                      </Link>

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <Link
                              to={`/hotels/hotel/${item.hotel?._id}`}
                              className="no-underline text-gray-900 hover:text-red-600 transition-colors min-w-0"
                            >
                              <h2 className="font-bold text-lg text-gray-900 mb-0 truncate">
                                {item.hotel?.name || "Hotel Stay"}
                              </h2>
                            </Link>

                            <span
                              className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold shrink-0 ${
                                isConfirmed
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-red-50 text-red-600 border border-red-200"
                              }`}
                            >
                              {item.bookingStatus}
                            </span>
                          </div>

                          {item.hotel?.location && (
                            <p className="flex items-center gap-1 text-gray-500 text-xs sm:text-sm mt-1 mb-0">
                              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                              <span className="truncate">{item.hotel.location}</span>
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 text-xs sm:text-sm pt-2 border-t border-gray-100">
                          <div>
                            <p className="text-gray-400 mb-0.5">Booked By</p>
                            <p className="font-semibold text-gray-800 mb-0 truncate">
                              {item.user?.name || "Guest"}
                            </p>
                          </div>

                          <div>
                            <p className="text-gray-400 mb-0.5 flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" /> Check-in
                            </p>
                            <p className="font-semibold text-gray-800 mb-0">
                              {new Date(item.checkInDate).toLocaleDateString()}
                            </p>
                          </div>

                          <div>
                            <p className="text-gray-400 mb-0.5 flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" /> Check-out
                            </p>
                            <p className="font-semibold text-gray-800 mb-0">
                              {new Date(item.checkOutDate).toLocaleDateString()}
                            </p>
                          </div>

                          <div>
                            <p className="text-gray-400 mb-0.5">Rooms</p>
                            <p className="font-semibold text-gray-800 mb-0">{item.numberOfRooms}</p>
                          </div>

                          <div>
                            <p className="text-gray-400 mb-0.5 flex items-center gap-1">
                              <Users className="w-3.5 h-3.5" /> Guests
                            </p>
                            <p className="font-semibold text-gray-800 mb-0">{item.numberOfGuests}</p>
                          </div>

                          <div>
                            <p className="text-gray-400 mb-0.5">Total Amount</p>
                            <p className="font-bold text-emerald-600 mb-0">
                              {currency}
                              {item.totalPrice}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Reception QR Pass (Confirmed bookings only) */}
                    {isConfirmed && (
                      <div className="bg-gray-50 border border-gray-200/80 rounded-2xl p-4 flex flex-col items-center justify-center text-center lg:w-44 shrink-0">
                        <div className="bg-white p-2 rounded-xl border border-gray-100 shadow-sm">
                          <img className="w-24 h-24 object-contain" src={assets.QR} alt="Check-in QR code" />
                        </div>
                        <p className="text-xs font-medium text-gray-500 mt-2 mb-0">Show QR at reception</p>
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="px-5 sm:px-6 py-3 bg-gray-50/80 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-gray-400">
                      Booked on {new Date(item.createdAt).toLocaleDateString()}
                    </span>

                    {isConfirmed ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handlingCancelBooking(item._id)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white text-xs font-semibold shadow-sm transition active:scale-95"
                      >
                        {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>{isBusy ? "Cancelling..." : "Cancel Booking"}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteBooking(item._id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-red-200 bg-white hover:bg-red-50 text-red-600 disabled:opacity-50 text-xs font-semibold transition active:scale-95"
                      >
                        {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                        <span>{isBusy ? "Deleting..." : "Delete"}</span>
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

export default MyBookings;
