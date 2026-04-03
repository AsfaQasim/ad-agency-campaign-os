/**
 * Mock AI Service
 * Simulates an OpenAI-style generative response with a 2-second delay.
 * Returns structured creative copy: headlines, body, CTA, channels, KPIs.
 */

const headlineBank = {
  awareness: [
    'Discover What Sets {brand} Apart',
    'The Future of {industry} Starts Here',
    'Meet the Brand Redefining Standards',
    '{brand}: See the Difference',
  ],
  conversion: [
    'Limited Time — Act Now on {brand}',
    'Join 10,000+ Happy {brand} Customers',
    'Your Search Ends Here',
    '{brand}: Results You Can Measure',
  ],
  engagement: [
    'Be Part of the {brand} Community',
    'Share Your {brand} Story',
    'Join the Conversation with {brand}',
    'Your Voice Matters to {brand}',
  ],
  retention: [
    '{brand} Appreciates Your Loyalty',
    'Unlock Exclusive {brand} Rewards',
    'You Deserve the Best — Stay With {brand}',
    'Thank You for Choosing {brand}',
  ],
};

const ctaBank = {
  awareness:  ['Learn More', 'Explore Now', 'Watch the Story'],
  conversion: ['Shop Now', 'Get Started', 'Claim Your Offer'],
  engagement: ['Join Us', 'Share Now', 'Start the Conversation'],
  retention:  ['Redeem Reward', 'Renew Today', 'See What\'s New'],
};

const channelMap = {
  'Gen Z':         ['TikTok', 'Instagram Reels', 'YouTube Shorts', 'Snapchat'],
  'Millennials':   ['Instagram', 'Facebook', 'YouTube', 'Podcasts'],
  'Professionals': ['LinkedIn', 'Google Ads', 'Email Marketing', 'Industry Blogs'],
  'Parents':       ['Facebook', 'Pinterest', 'YouTube', 'Google Display Network'],
  'General':       ['Google Ads', 'Meta Ads', 'YouTube', 'Programmatic Display'],
};

function inferAudience(targetAudience) {
  const lower = (targetAudience || '').toLowerCase();
  if (lower.includes('gen z') || lower.includes('teen'))            return 'Gen Z';
  if (lower.includes('millennial') || lower.includes('25-3'))       return 'Millennials';
  if (lower.includes('professional') || lower.includes('b2b'))      return 'Professionals';
  if (lower.includes('parent') || lower.includes('famil'))          return 'Parents';
  return 'General';
}

function fill(template, vars) {
  return template
    .replace(/{brand}/g, vars.brand)
    .replace(/{industry}/g, vars.industry || 'the Industry');
}

/**
 * generateCopy — called by POST /api/briefs/generate/copy
 * Simulates a 2-second delay and returns structured JSON.
 */
async function generateCopy({ brandName, industry, objective, targetAudience, tone, budget }) {
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const obj = (objective || 'awareness').toLowerCase();
  const pool = headlineBank[obj] || headlineBank.awareness;
  const ctas = ctaBank[obj] || ctaBank.awareness;
  const audience = inferAudience(targetAudience);
  const channels = channelMap[audience] || channelMap.General;
  const vars = { brand: brandName, industry };

  return {
    title: `${brandName} — ${objective.charAt(0).toUpperCase() + objective.slice(1)} Campaign Brief`,
    headlines: pool.map((h) => fill(h, vars)),
    body: `This campaign targets ${targetAudience || 'a broad audience'} with a ${tone || 'professional'} tone. `
      + `The primary objective is ${objective}. We recommend a multi-channel approach across `
      + `${channels.join(', ')} to maximise reach and `
      + `${obj === 'conversion' ? 'drive measurable ROI' : 'build lasting brand equity'}. `
      + (budget ? `With a budget of ${budget}, we project strong performance across all KPIs.` : ''),
    cta: ctas[Math.floor(Math.random() * ctas.length)],
    tone: tone || 'Professional',
    channels,
    budget_split: channels.reduce((acc, ch, i) => {
      const pct = i === 0 ? 35 : i === 1 ? 30 : i === 2 ? 20 : 15;
      acc[ch] = `${pct}%`;
      return acc;
    }, {}),
    kpis: obj === 'conversion'
      ? ['ROAS > 4x', 'CPA < $25', 'Conversion Rate > 3.5%']
      : ['Reach > 1M impressions', 'Engagement Rate > 2.5%', 'Brand Lift > 8%'],
    generated_at: new Date().toISOString(),
  };
}

module.exports = { generateCopy };
