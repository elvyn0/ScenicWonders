import { NavLink, Link } from "react-router-dom";
import { LayoutDashboard, PlusCircle, Building2, CalendarCheck2, LogOut } from "lucide-react";
import { assets } from "../assets/assets";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/addhotel", label: "Add Hotel", icon: PlusCircle },
  { to: "/hotelslist", label: "Hotels", icon: Building2 },
  { to: "/bookingsList", label: "Bookings", icon: CalendarCheck2 },
];

function NavTab({ item, mobile = false }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        mobile
          ? `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 ${
              isActive
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`
          : `inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
              isActive
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
            }`
      }
    >
      <Icon className={mobile ? "w-3.5 h-3.5" : "w-4 h-4"} />
      <span>{item.label}</span>
    </NavLink>
  );
}

function Headers({ setToken }) {
  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded-xl pr-2"
          >
            <img
              className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-200 group-hover:scale-105 transition-transform duration-200"
              src={assets.sw_logo}
              alt="Scenic Wonders logo"
            />
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
                  Scenic Wonders
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-900 text-white">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">Management Console</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Admin navigation"
            className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60"
          >
            {navItems.map((item) => (
              <NavTab key={item.to} item={item} />
            ))}
          </nav>

          {/* Logout */}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>

        {/* Mobile Navigation */}
        <nav
          aria-label="Mobile admin navigation"
          className="flex md:hidden items-center gap-1.5 pb-3 overflow-x-auto"
        >
          {navItems.map((item) => (
            <NavTab key={item.to} item={item} mobile />
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Headers;
