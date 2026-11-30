import assets from "../../assets/assets";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { FaBinoculars } from "react-icons/fa6";
import { FaMapMarkedAlt } from "react-icons/fa";
import { Link } from "react-router-dom";
import "swiper/css";

const leftSlides = [
  { src: assets.travel1B, label: "Scenic Trails" },
  { src: assets.hampiB, label: "Hampi Heritage" },
  { src: assets.ootyB, label: "Ooty Hills" },
];

const centerSlides = [
  { src: assets.nepalB, label: "Nepal Peaks" },
  { src: assets.keralaB, label: "Kerala Backwaters" },
  { src: assets.lakshadweepB, label: "Lakshadweep" },
];

const rightSlides = [
  { src: assets.goaB, label: "Goa Coast" },
  { src: assets.lakshadweepB, label: "Island Escapes" },
  { src: assets.himalayaB, label: "Himalayas" },
];

function HeroSwiperColumn({ slides, heightClass, delay = 3000 }) {
  return (
    <Swiper
      className="w-full rounded-3xl overflow-hidden shadow-lg ring-1 ring-black/5"
      modules={[Autoplay]}
      autoplay={{ delay, disableOnInteraction: false }}
      speed={1200}
      loop={true}
    >
      {slides.map((slide, idx) => (
        <SwiperSlide key={idx}>
          <div className={`relative w-full ${heightClass} overflow-hidden group`}>
            <img
              src={slide.src}
              alt={slide.label}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex items-end p-4">
              <span className="text-white text-xs sm:text-sm font-semibold tracking-wide drop-shadow">
                {slide.label}
              </span>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-rose-50/50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Visual Gallery */}
        <div className="lg:col-span-7 order-2 lg:order-1">
          {/* Mobile Carousel */}
          <div className="md:hidden">
            <HeroSwiperColumn slides={centerSlides} heightClass="h-64 sm:h-80" delay={2800} />
          </div>

          {/* Desktop 3-Column Staggered Showcase */}
          <div className="hidden md:grid grid-cols-3 gap-4 items-center">
            <HeroSwiperColumn slides={leftSlides} heightClass="h-[290px] lg:h-[340px]" delay={3200} />
            <HeroSwiperColumn slides={centerSlides} heightClass="h-[360px] lg:h-[430px]" delay={2800} />
            <HeroSwiperColumn slides={rightSlides} heightClass="h-[290px] lg:h-[340px]" delay={3600} />
          </div>
        </div>

        {/* Hero Copy & CTAs */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-center lg:text-left">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-50 border border-red-100 text-red-600 text-xs font-semibold tracking-wide mb-4">
            Curated Travel &amp; Stays
          </span>

          <h1 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold text-gray-900 tracking-tight leading-[1.15]">
            Discover, Share &amp; Book Your Next Journey
          </h1>

          <p className="mt-4 text-sm sm:text-base text-gray-600 leading-relaxed max-w-lg mx-auto lg:mx-0">
            Explore destinations, share travel experiences, and book hotels — all in one platform.
          </p>

          <div className="mt-7 flex flex-wrap gap-3 items-center justify-center lg:justify-start">
            <Link
              to="/explore"
              className="no-underline inline-flex items-center gap-2.5 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-full text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-200 active:scale-95"
            >
              <FaBinoculars size={16} />
              <span>Explore Places</span>
            </Link>

            <Link
              to="/hotels-bookings"
              className="no-underline inline-flex items-center gap-2.5 bg-gray-900 hover:bg-gray-800 text-white px-6 py-3 rounded-full text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-200 active:scale-95"
            >
              <FaMapMarkedAlt size={16} />
              <span>Book Stays</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
