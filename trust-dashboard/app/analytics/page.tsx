import { TrustTrendChart } from "@/components/dashboard/TrustTrendChart";
import { MetricsGrid } from "@/components/dashboard/MetricsGrid";

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-[rgb(var(--color-background))]">
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6 lg:py-8 space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Analytics
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Deep insights into trust trends and performance.
          </p>
        </header>

        <section className="space-y-6">
          <TrustTrendChart />
          <MetricsGrid />
        </section>
      </div>
    </div>
  );
}

