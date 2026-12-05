import { NavLink } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { assets } from "../assets/assets";

const actions = [
  {
    to: "/addhotel",
    title: "Add Hotels",
    description: "Publish a new property with photos, pricing, rooms, and weekend deal status.",
    image: assets.addHotel,
    badge: "Create",
  },
  {
    to: "/hotelslist",
    title: "Hotels List",
    description: "Browse all listed properties, inspect room inventory, and manage removals.",
    image: assets.hotelList,
    badge: "Catalog",
  },
  {
    to: "/bookingsList",
    title: "Bookings List",
    description: "Monitor confirmed and cancelled guest reservations across destinations.",
    image: assets.hotelBooking,
    badge: "Reservations",
  },
];

function Nav() {
  return (
    <section aria-label="Quick actions" className="animate-fade-up">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">Quick Actions</h2>
        <span className="text-xs sm:text-sm text-slate-500">Select a workspace</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {actions.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-lg hover:border-slate-300 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full mb-2">
                    {item.badge}
                  </span>
                  <h3 className="font-bold text-lg sm:text-xl text-slate-900 group-hover:text-slate-950">
                    {item.title}
                  </h3>
                </div>
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 group-hover:bg-slate-900 group-hover:text-white flex items-center justify-center transition-colors duration-200 shrink-0">
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                </div>
              </div>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{item.description}</p>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 border border-slate-100 p-3 overflow-hidden aspect-16/10 flex items-center justify-center">
              <img
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                src={item.image}
                alt={item.title}
                loading="lazy"
              />
            </div>
          </NavLink>
        ))}
      </div>
    </section>
  );
}

export default Nav;
