export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-[rgb(var(--color-background))]">
      <div className="mx-auto max-w-3xl px-4 py-6 lg:px-6 lg:py-8 space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Settings
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your account, preferences, and notification settings.
          </p>
        </header>

        <section className="space-y-4">
          <div className="card">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Trust alerts
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Configure when TrustLens should alert you about drops in trust
              score, spikes in fake reviews, or delivery issues.
            </p>
          </div>

          <div className="card">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Notifications
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Control email alerts and in-app notifications for new insights,
              weekly summaries, and high-severity incidents.
            </p>
          </div>

          <div className="card">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Appearance
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose light or dark mode, card density, and animation
              preferences for your dashboard experience.
            </p>
          </div>

          <div className="card">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Data thresholds
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Define what counts as high, medium, and low trust so scores and
              badges match your organization&apos;s risk appetite.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

