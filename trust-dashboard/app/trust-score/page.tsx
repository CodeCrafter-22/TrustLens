import { TrustScoreGauge } from "@/components/dashboard/TrustScoreGauge";
import { MetricsGrid } from "@/components/dashboard/MetricsGrid";

export default function TrustScorePage() {
  return (
    <div className="min-h-screen bg-[rgb(var(--color-background))]">
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6 lg:py-8 space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Trust Score
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor overall seller trust and key health indicators.
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <TrustScoreGauge score={87} trend={5} />
          </div>
          <div className="lg:col-span-2">
            <MetricsGrid />
          </div>
        </section>
      </div>
    </div>
  );
}

