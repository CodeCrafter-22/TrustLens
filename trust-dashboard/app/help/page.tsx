export default function HelpPage() {
  return (
    <div className="min-h-screen bg-[rgb(var(--color-background))]">
      <div className="mx-auto max-w-3xl px-4 py-6 lg:px-6 lg:py-8 space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Help &amp; Support
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Find answers, contact support, and explore documentation.
          </p>
        </header>

        <section className="space-y-4">
          <div className="card">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Getting Started
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Learn how to interpret trust scores and analytics.
            </p>
          </div>

          <div className="card">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Need more help?
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Email{" "}
              <a
                href="mailto:support@trustscore.app"
                className="font-medium text-indigo-600 hover:underline"
              >
                support@trustscore.app
              </a>{" "}
              and our team will get back to you.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

