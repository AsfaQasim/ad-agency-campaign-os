import { useState } from 'react';

const STEPS = ['Brand Info', 'Objective', 'Audience & Tone', 'Generate Brief'];

export default function BriefBuilder() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    brandName: '',
    industry: '',
    website: '',
    objective: '',
    budget: '',
    targetAudience: '',
    tone: '',
    channels: [],
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const canNext = () => {
    if (step === 0) return form.brandName && form.industry;
    if (step === 1) return form.objective;
    if (step === 2) return form.targetAudience && form.tone;
    return true;
  };

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);
    try {
      // Call backend mock AI endpoint — falls back to local mock if server is down
      const res = await fetch('/api/briefs/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer demo-token',
        },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setResult(await res.json());
      } else {
        throw new Error('API unavailable');
      }
    } catch {
      // Fallback: simulate locally with 2s delay
      await new Promise((r) => setTimeout(r, 2000));
      setResult({
        title: `${form.brandName} — ${form.objective} Campaign Brief`,
        headlines: [
          'Discover What Sets Us Apart',
          'The Future Starts Here',
          `Meet ${form.brandName}`,
        ],
        body: `This campaign targets ${form.targetAudience} with a ${form.tone} tone. The primary objective is ${form.objective}. We recommend a multi-channel approach to maximise reach and drive measurable results.`,
        tone: form.tone,
        channels: ['Google Ads', 'Meta Ads', 'YouTube', 'Programmatic Display'],
        budget_split: { 'Google Ads': '35%', 'Meta Ads': '30%', YouTube: '20%', 'Programmatic Display': '15%' },
        kpis: ['ROAS > 4x', 'CPA < $25', 'Conversion Rate > 3.5%'],
        generated_at: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    // Placeholder for PDF generation (e.g., jsPDF, html2pdf)
    const content = JSON.stringify(result, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${form.brandName.replace(/\s+/g, '_')}_brief.json`;
    a.click();
    URL.revokeObjectURL(url);
    alert('PDF generation placeholder — in production, use jsPDF or html2pdf.js to generate a styled PDF.');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Brief Builder</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Generate a creative campaign brief in seconds using AI.</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2 flex-1">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold shrink-0 transition-all duration-300 ${
              i < step ? 'bg-emerald-500 text-white' :
              i === step ? 'bg-brand-600 text-white ring-4 ring-brand-100 dark:ring-brand-900/40' :
              'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
            }`}>
              {i < step ? <CheckIcon /> : i + 1}
            </div>
            <span className={`text-xs font-medium hidden sm:block ${i === step ? 'text-brand-600 dark:text-brand-400' : 'text-gray-400'}`}>
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 rounded-full ${i < step ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-gray-700'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="glass-card p-8">
        {step === 0 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Brand Information</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Brand Name *</label>
              <input className="input-field" placeholder="e.g. Nike" value={form.brandName} onChange={update('brandName')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Industry *</label>
              <select className="input-field" value={form.industry} onChange={update('industry')}>
                <option value="">Select industry</option>
                <option>Technology</option>
                <option>Fashion & Apparel</option>
                <option>Food & Beverage</option>
                <option>Finance</option>
                <option>Healthcare</option>
                <option>Entertainment</option>
                <option>Automotive</option>
                <option>Real Estate</option>
                <option>E-Commerce</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Website</label>
              <input className="input-field" placeholder="https://..." value={form.website} onChange={update('website')} />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Campaign Objective</h2>
            <div className="grid grid-cols-2 gap-3">
              {['Awareness', 'Conversion', 'Engagement', 'Retention'].map((obj) => (
                <button
                  key={obj}
                  onClick={() => setForm((f) => ({ ...f, objective: obj }))}
                  className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                    form.objective === obj
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 dark:border-brand-400'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <p className="font-semibold text-gray-900 dark:text-white">{obj}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {obj === 'Awareness' && 'Increase brand visibility and reach'}
                    {obj === 'Conversion' && 'Drive sales and measurable ROI'}
                    {obj === 'Engagement' && 'Build community and interactions'}
                    {obj === 'Retention' && 'Keep existing customers coming back'}
                  </p>
                </button>
              ))}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Monthly Budget</label>
              <input className="input-field" placeholder="e.g. $50,000" value={form.budget} onChange={update('budget')} />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Audience & Tone</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Target Audience *</label>
              <textarea
                className="input-field min-h-[80px]"
                placeholder="e.g. Gen Z fitness enthusiasts aged 18-25 in the US"
                value={form.targetAudience}
                onChange={update('targetAudience')}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Brand Tone *</label>
              <div className="flex flex-wrap gap-2">
                {['Professional', 'Playful', 'Bold', 'Minimalist', 'Luxurious', 'Edgy'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setForm((f) => ({ ...f, tone: t }))}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      form.tone === t
                        ? 'bg-brand-600 text-white'
                        : 'bg-gray-100 dark:bg-surface-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-surface-900'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Review & Generate</h2>

            {/* Summary */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <SummaryItem label="Brand" value={form.brandName} />
              <SummaryItem label="Industry" value={form.industry} />
              <SummaryItem label="Objective" value={form.objective} />
              <SummaryItem label="Budget" value={form.budget || 'Not specified'} />
              <SummaryItem label="Audience" value={form.targetAudience} className="col-span-2" />
              <SummaryItem label="Tone" value={form.tone} />
            </div>

            {!result && (
              <button onClick={handleGenerate} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? (
                  <>
                    <Spinner />
                    AI is generating your brief...
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-5 h-5" />
                    Generate Brief with AI
                  </>
                )}
              </button>
            )}

            {/* AI Result */}
            {result && (
              <div className="space-y-5 border-t border-gray-200 dark:border-gray-700 pt-6">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center">
                    <SparklesIcon className="w-3.5 h-3.5 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900 dark:text-white">AI-Generated Brief</h3>
                </div>

                <div className="bg-gray-50 dark:bg-surface-900 rounded-xl p-5 space-y-4">
                  <h4 className="font-bold text-lg text-gray-900 dark:text-white">{result.title}</h4>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Headlines</p>
                    <ul className="space-y-1">
                      {result.headlines.map((h, i) => (
                        <li key={i} className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-2">
                          <span className="text-brand-500">&#9670;</span> {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Strategy</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{result.body}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Tone</p>
                      <span className="inline-block px-3 py-1 bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400 rounded-lg text-sm font-medium">{result.tone}</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Channels</p>
                      <div className="flex flex-wrap gap-1.5">
                        {result.channels.map((ch) => (
                          <span key={ch} className="px-2.5 py-1 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 rounded-lg text-xs font-medium">{ch}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Target KPIs</p>
                    <div className="flex flex-wrap gap-2">
                      {result.kpis.map((kpi) => (
                        <span key={kpi} className="px-3 py-1.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-semibold">{kpi}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={handleDownloadPDF} className="btn-primary flex items-center gap-2">
                    <DownloadIcon className="w-4 h-4" />
                    Download PDF
                  </button>
                  <button onClick={() => { setResult(null); setStep(0); setForm({ brandName: '', industry: '', website: '', objective: '', budget: '', targetAudience: '', tone: '', channels: [] }); }} className="btn-secondary">
                    Start Over
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        {(!result || step < 3) && (
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
            <button
              onClick={() => setStep((s) => s - 1)}
              disabled={step === 0}
              className="btn-secondary disabled:opacity-30"
            >
              Back
            </button>
            {step < 3 && (
              <button
                onClick={() => setStep((s) => s + 1)}
                disabled={!canNext()}
                className="btn-primary disabled:opacity-30"
              >
                Continue
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* Small helper components */
function SummaryItem({ label, value, className = '' }) {
  return (
    <div className={className}>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
      <p className="font-semibold text-gray-900 dark:text-white mt-0.5">{value}</p>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

function SparklesIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.912 5.813a2 2 0 001.275 1.275L21 12l-5.813 1.912a2 2 0 00-1.275 1.275L12 21l-1.912-5.813a2 2 0 00-1.275-1.275L3 12l5.813-1.912a2 2 0 001.275-1.275L12 3z" />
    </svg>
  );
}

function DownloadIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
