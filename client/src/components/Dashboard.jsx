import KPICards from './KPICards';
import CampaignChart from './CampaignChart';
import CampaignTable from './CampaignTable';
import data from '../data.json';

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Welcome back. Here's what's happening across your campaigns.</p>
        </div>
        <button className="btn-primary hidden sm:block">+ New Campaign</button>
      </div>

      <KPICards kpis={data.kpis} />
      <CampaignChart data={data.chartData} />
      <CampaignTable campaigns={data.campaigns} />
    </div>
  );
}
