function StatCart({
  title,
  value,
  Icon,
  subtitle,
  className = "bg-white border-slate-200/80 text-slate-900",
  iconWrapClass = "bg-slate-100 text-slate-700",
  titleClass = "text-slate-500",
  subtitleClass = "text-slate-400",
}) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-4 ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className={`text-sm font-semibold ${titleClass}`}>{title}</p>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconWrapClass}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div>
        <p className="text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums">{value}</p>
        {subtitle && <p className={`text-xs mt-1 font-medium ${subtitleClass}`}>{subtitle}</p>}
      </div>
    </div>
  );
}

export default StatCart;
