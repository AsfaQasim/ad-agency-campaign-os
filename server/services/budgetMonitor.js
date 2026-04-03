/**
 * Budget Monitor Service (WebSocket Notifications)
 *
 * Periodically checks all active campaigns for budget spend > 90%.
 * Emits Socket.io events when thresholds are exceeded.
 *
 * In production this would query the real DB; here we simulate
 * with in-memory mock data so it works without PostgreSQL running.
 */

const ALERT_THRESHOLD = 90; // percent
const CHECK_INTERVAL = 30_000; // 30 seconds

// Simulated campaign spend data (mirrors data.json)
const mockCampaigns = [
  { id: '1', name: 'Nike Summer Sprint',     budget: 250000, spend: 187400 },
  { id: '2', name: 'Apple Vision Launch',    budget: 500000, spend: 412000 },
  { id: '3', name: 'Spotify Wrapped \'25',   budget: 180000, spend: 180000 },
  { id: '5', name: 'Airbnb Holiday Homes',   budget: 200000, spend: 163000 },
  { id: '7', name: 'Coca-Cola Zero Refresh', budget: 150000, spend: 98000  },
];

function startBudgetMonitor(io) {
  console.log('[BudgetMonitor] Started — checking every 30s');

  function check() {
    // Simulate slight spend increments each cycle
    mockCampaigns.forEach((c) => {
      c.spend = Math.min(c.spend + Math.random() * 2000, c.budget * 1.05);
      const pct = (c.spend / c.budget) * 100;

      if (pct >= ALERT_THRESHOLD) {
        const alert = {
          id: `alert-${c.id}-${Date.now()}`,
          campaignId: c.id,
          campaignName: c.name,
          spendPct: pct.toFixed(1),
          message: `"${c.name}" has consumed ${pct.toFixed(1)}% of its $${c.budget.toLocaleString()} budget`,
          severity: pct >= 100 ? 'critical' : 'warning',
          timestamp: new Date().toISOString(),
        };
        io.emit('budget:alert', alert);
      }
    });
  }

  // First check after 5s, then every CHECK_INTERVAL
  setTimeout(check, 5000);
  setInterval(check, CHECK_INTERVAL);
}

module.exports = { startBudgetMonitor };
