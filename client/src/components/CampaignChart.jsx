import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';

const formatter = (v) =>
  v >= 1_000_000 ? `$${(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `$${(v / 1_000).toFixed(0)}K` : `$${v}`;

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-4 !shadow-xl text-sm">
      <p className="font-semibold text-gray-900 dark:text-white mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: entry.color }} />
            <span className="text-gray-500 dark:text-gray-400">{entry.name}</span>
          </span>
          <span className="font-semibold text-gray-900 dark:text-white">
            {entry.name === 'Conversions' ? entry.value.toLocaleString() : formatter(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function CampaignChart({ data }) {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Performance Overview</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Revenue vs Spend — Last 7 months</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-brand-500" />Revenue</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-violet-500" />Spend</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="gRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5c7cfa" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#5c7cfa" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gSpend" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:opacity-10" />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={formatter} tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#5c7cfa" strokeWidth={2.5} fill="url(#gRevenue)" />
          <Area type="monotone" dataKey="spend" name="Spend" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#gSpend)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
