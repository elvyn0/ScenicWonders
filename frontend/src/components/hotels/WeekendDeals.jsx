import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { Link } from "react-router-dom";
import WeekendDealsItem from "./WeekenddealItem";
import toast from "react-hot-toast";

function WeekendDeals() {
  const { api, hotelsList, setHotelsList } = useContext(AppContext);
  const [loading, setLoading] = useState(hotelsList.length === 0);
  const [error, setError] = useState(null);

  // Fetching hotels (Stale-While-Revalidate)
  useEffect(() => {
    const fetchList = async (isBackground = false) => {
      try {
        if (!isBackground) setLoading(true);
        setError(null);

        const response = await api.get("/api/hotels/list");

        if (response.data.success) {
          setHotelsList(response.data.hotels);
          setError(null);
        } else {
          if (!isBackground) toast.error(response.data.message);
          if (hotelsList.length === 0) setError("Failed to load data");
        }
      } catch (err) {
        console.error(err);
        if (!isBackground && hotelsList.length === 0) {
          toast.error(err.response?.data?.message || "Something went wrong");
          setError("Server not responding...");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchList(hotelsList.length > 0);
  }, []);

  // Handling error state when no data exists //
  if (error && hotelsList.length === 0)
    return (
      <div className="text-center text-sm text-red-600 font-semibold py-12 px-4">
        <p className="mb-0">{error}</p>
      </div>
    );

  // Filtering hotels by weekend Deals
  const weekendDeals = hotelsList.filter((item) => item.weekendDeals === true).slice(0, 4);

  return (
    <section className="bg-gray-50/90 border-t border-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600 mb-1">
              Handpicked Stays
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight mb-0">
              Weekend Deals
            </h2>
          </div>

          <Link
            to="/hotels-bookings"
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-sm font-semibold text-gray-700 hover:text-gray-900 bg-white border border-gray-200 px-4 py-2 rounded-full shadow-sm hover:shadow transition no-underline"
          >
            <span>Explore more</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Content */}
        {loading && weekendDeals.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <div className="aspect-[4/3] w-full bg-gray-200" />
                <div className="p-4 space-y-2.5">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-4 bg-gray-200 rounded w-1/3 mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : weekendDeals.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl py-10 px-4 text-center text-sm text-gray-500">
            No weekend deals available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {weekendDeals.map((item) => (
              <WeekendDealsItem
                key={item._id}
                id={item._id}
                name={item.name}
                image={item.hotelImage?.url}
                pricePerNight={item.pricePerNight}
                destination={item.location}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default WeekendDeals;
