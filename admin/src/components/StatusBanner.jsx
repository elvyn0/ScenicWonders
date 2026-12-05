import { useEffect, useState, useCallback } from "react";
import { Users, Hotel, NotepadText, IndianRupee, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import StatCart from "./StatCart";
import api from "../api/axios";

function StatusBanner() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchStatus = useCallback(async (showToastOnRefresh = false) => {
    try {
      setLoading(true);
      setError(false);
      const response = await api.get("/api/bookings/admin/bookingStatus");

      if (response.data.success) {
        setStatus({
          totalUsers: response.data.totalUsers ?? 0,
          totalHotels: response.data.totalHotels ?? 0,
          totalBookings: response.data.totalBookings ?? 0,
          totalRevenue: response.data.totalRevenue ?? 0,
        });
        if (showToastOnRefresh) toast.success("Dashboard stats updated");
      } else {
        setError(true);
        toast.error(response.data.message);
      }
    } catch (err) {
      console.error(err);
      setError(true);
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const formatNumber = (val) => Number(val || 0).toLocaleString("en-IN");
  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(val || 0));

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden animate-fade-up">
      {/* Header */}
      <div className="bg-slate-900 px-5 py-4 sm:px-6 sm:py-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-bold text-xl sm:text-2xl text-white tracking-tight">Dashboard Overview</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            Real-time metrics across users, properties, bookings, and revenue
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchStatus(true)}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="p-5 sm:p-6">
        {loading && !status ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[...Array(4)].map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/80 p-5 bg-slate-50 animate-pulse space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="h-4 w-24 bg-slate-200 rounded" />
                  <div className="h-10 w-10 bg-slate-200 rounded-xl" />
                </div>
                <div className="h-8 w-28 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        ) : error && !status ? (
          <div className="py-8 text-center">
            <p className="text-sm text-slate-600 mb-3">Unable to load dashboard metrics right now.</p>
            <button
              type="button"
              onClick={() => fetchStatus()}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : (
          status && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              <StatCart
                title="Total Users"
                value={formatNumber(status.totalUsers)}
                Icon={Users}
                subtitle="Registered travelers"
                iconWrapClass="bg-blue-50 text-blue-600"
              />
              <StatCart
                title="Total Hotels"
                value={formatNumber(status.totalHotels)}
                Icon={Hotel}
                subtitle="Active listed properties"
                iconWrapClass="bg-amber-50 text-amber-600"
              />
              <StatCart
                title="Total Bookings"
                value={formatNumber(status.totalBookings)}
                Icon={NotepadText}
                subtitle="All-time reservations"
                iconWrapClass="bg-violet-50 text-violet-600"
              />
              <StatCart
                title="Total Revenue"
                value={formatCurrency(status.totalRevenue)}
                Icon={IndianRupee}
                subtitle="Confirmed booking volume"
                className="bg-linear-to-br from-emerald-600 to-teal-700 border-emerald-500/40 text-white"
                iconWrapClass="bg-white/20 text-white"
                titleClass="text-emerald-50"
                subtitleClass="text-emerald-100/90"
              />
            </div>
          )
        )}
      </div>
    </section>
  );
}

export default StatusBanner;
