import { useContext } from "react";
import { MapPin } from "lucide-react";
import { AppContext } from "../../context/AppContext";
import { Link } from "react-router-dom";
import { getOptimizedImageUrl } from "../../utils/imageOptimizer";

function WeekendDealsItem({ id, name, image, pricePerNight, destination }) {
  const { currency } = useContext(AppContext);

  return (
    <Link
      to={`/hotels/hotel/${id}`}
      state={{ hotel: { _id: id, name, hotelImage: { url: image }, pricePerNight, location: destination } }}
      className="no-underline group block h-full"
    >
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-full">
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
          <img
            src={getOptimizedImageUrl(image, { width: 500 })}
            alt={name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-semibold text-gray-800 shadow-sm">
            Weekend Deal
          </span>
        </div>

        <div className="p-4 flex flex-col flex-1 justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-gray-900 truncate mb-1 group-hover:text-red-600 transition-colors">
              {name}
            </h3>

            <p className="flex items-center gap-1 text-xs text-gray-500 mb-0 truncate">
              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span className="truncate">{destination}</span>
            </p>
          </div>

          <div className="pt-2.5 border-t border-gray-100 flex items-baseline justify-between">
            <span className="text-xs text-gray-400">Starting from</span>
            <p className="text-base font-bold text-gray-900 mb-0">
              {currency}
              {pricePerNight}
              <span className="text-xs font-normal text-gray-400"> / night</span>
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default WeekendDealsItem;
