export default function KPICards({ kpis }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {kpis.map((kpi, i) => (
        <div key={i} className="glass-card p-6 group hover:scale-[1.02] transition-transform duration-300">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{kpi.label}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
            {kpi.prefix}{kpi.value}
          </p>
          <div className="mt-3 flex items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 text-sm font-semibold ${kpi.change >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
              <ArrowIcon up={kpi.change >= 0} />
              {Math.abs(kpi.change)}%
            </span>
            <span className="text-xs text-gray-400">vs last month</span>
          </div>
          {/* Accent bar */}
          <div className={`mt-4 h-1 w-12 rounded-full ${
            i === 0 ? 'bg-brand-500' : i === 1 ? 'bg-violet-500' : i === 2 ? 'bg-emerald-500' : 'bg-amber-500'
          }`} />
        </div>
      ))}
    </div>
  );
}

function ArrowIcon({ up }) {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {up ? <path d="M18 15l-6-6-6 6" /> : <path d="M6 9l6 6 6-6" />}
    </svg>
  );
}
