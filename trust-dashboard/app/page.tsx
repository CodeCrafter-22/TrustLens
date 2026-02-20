'use client';
import { useAuth } from '@/lib/useAuth';
import { useSellers } from '@/lib/useSellers';
import { TrustScoreGauge } from "@/components/dashboard/TrustScoreGauge";
import { TrustTrendChart } from "@/components/dashboard/TrustTrendChart";
import { FakeReviewPanel } from "@/components/dashboard/FakeReviewPanel";

export default function Home() {
  const { user } = useAuth();
  const { sellers, loading } = useSellers(user?.uid ?? null);

  const avgScore = sellers.length > 0
    ? Math.round(sellers.reduce((sum, s) => sum + (s.finalScore || 0), 0) / sellers.length)
    : 0;

  const highRisk = sellers.filter(s => s.riskLevel === 'HIGH').length;
  const withFlags = sellers.filter(s => s.totalFlags > 0).length;
  const withPriceFlags = sellers.filter(s => s.priceFlags && s.priceFlags.length > 0).length;

  const now = new Date();

  return (
    <div className="min-h-screen bg-[rgb(var(--color-background))]">
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6 lg:py-8 space-y-6">
        <header className="mb-4">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Dashboard Overview
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {loading ? 'Loading your data...' : sellers.length === 0
              ? 'Save sellers from the extension to see your data here'
              : `${sellers.length} sellers tracked · Last updated: ${now.toLocaleDateString()}`}
          </p>
        </header>

        {/* Stats row */}
        {sellers.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card text-center">
              <div className="text-3xl font-bold text-indigo-600">{sellers.length}</div>
              <div className="text-sm text-slate-500 mt-1">Sellers Tracked</div>
            </div>
            <div className="card text-center">
              <div className="text-3xl font-bold text-emerald-600">{avgScore}</div>
              <div className="text-sm text-slate-500 mt-1">Avg Trust Score</div>
            </div>
            <div className="card text-center">
              <div className="text-3xl font-bold text-red-600">{highRisk}</div>
              <div className="text-sm text-slate-500 mt-1">High Risk</div>
            </div>
            <div className="card text-center">
              <div className="text-3xl font-bold text-amber-600">{withFlags}</div>
              <div className="text-sm text-slate-500 mt-1">Fake Review Flags</div>
            </div>
          </div>
        )}

        {/* Score gauge for top seller or avg */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <TrustScoreGauge
              score={sellers.length > 0 ? avgScore : 0}
              trend={sellers.length > 0 ? 0 : undefined}
            />
          </div>
          <div className="lg:col-span-2 card flex items-center justify-center">
            {sellers.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">🔍</div>
                <p className="text-slate-500">No data yet. Install the extension and save a seller!</p>
              </div>
            ) : (
              <div className="w-full space-y-3 p-2">
                <h3 className="font-semibold text-slate-700 dark:text-slate-200">Recent Sellers</h3>
                {sellers.slice(0, 4).map(s => (
                  <div key={s.sellerId} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                    <div className="flex items-center gap-2">
                      <span>{s.marketplaceIcon}</span>
                      <span className="font-medium text-sm text-slate-800 dark:text-slate-200">{s.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {s.totalFlags > 0 && <span className="text-xs text-amber-500">⚠️ {s.totalFlags} flag{s.totalFlags !== 1 ? 's':''}</span>}
                      <span className={`font-bold text-lg ${s.riskLevel === 'LOW' ? 'text-emerald-600' : s.riskLevel === 'MODERATE' ? 'text-amber-600' : 'text-red-600'}`}>
                        {s.finalScore}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Charts */}
        <section className="grid gap-6 lg:grid-cols-2">
          <TrustTrendChart />
          <FakeReviewPanel />
        </section>
      </div>
    </div>
  );
}