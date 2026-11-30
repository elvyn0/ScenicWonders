import { NavLink } from "react-router-dom";
import { MapPin } from "lucide-react";
import assets from "../assets/assets";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";

const PLACES = [
  { to: "/nepal", name: "Nepal", subtitle: "Himalayan Peaks", image: assets.nepal },
  { to: "/rajasthan", name: "Rajasthan", subtitle: "Royal Heritage", image: assets.rajasthan },
  { to: "/tamilNadu", name: "Tamil Nadu", subtitle: "Temples & Hills", image: assets.tamilNadu },
  { to: "/kerala", name: "Kerala", subtitle: "Backwaters & Mist", image: assets.kerala },
  { to: "/maharashtra", name: "Maharashtra", subtitle: "Forts & Coastlines", image: assets.maharashtra },
  { to: "/punjab", name: "Punjab", subtitle: "Culture & Cuisine", image: assets.punjab },
];

function PlacesCategory() {
  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-red-600 mb-1">Destinations</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight mb-0">Places</h2>
        <p className="text-sm text-gray-500 mt-1 mb-0">Iconic regions handpicked for your next journey.</p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
        {PLACES.map((place) => (
          <NavLink
            key={place.to}
            to={place.to}
            className="no-underline group relative block overflow-hidden rounded-2xl bg-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 aspect-[4/3]"
          >
            <img
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              src={getOptimizedImageUrl(place.image, { width: 500 })}
              alt={place.name}
              loading="eager"
              fetchpriority="high"
              decoding="async"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 flex items-end justify-between gap-2 text-white">
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-[11px] sm:text-xs text-white/80 mb-0.5">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{place.subtitle}</span>
                </div>
                <h3 className="text-sm sm:text-lg font-bold text-white mb-0 truncate">{place.name}</h3>
              </div>

              <span className="hidden sm:inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm text-[11px] font-semibold text-white group-hover:bg-white group-hover:text-gray-900 transition-colors shrink-0">
                Explore →
              </span>
            </div>
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export default PlacesCategory;
