'use client';
import { useAuth } from '@/lib/useAuth';
import { useSellers } from '@/lib/useSellers';
import { motion } from 'framer-motion';
import { ExternalLink, Trash2, TrendingUp, AlertTriangle, DollarSign } from 'lucide-react';

function getRiskColor(level: string) {
  if (level === 'LOW') return { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200' };
  if (level === 'MODERATE') return { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' };
  return { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' };
}

export default function SellersPage() {
  const { user } = useAuth();
  const { sellers, loading, removeSeller } = useSellers(user?.uid ?? null);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (sellers.length === 0) {
    return (
      <div className="min-h-screen bg-[rgb(var(--color-background))]">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50 mb-2">Saved Sellers</h1>
          <p className="text-slate-500 mb-12">Your saved sellers from the TrustLens extension will appear here.</p>
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-2">No sellers saved yet</h2>
            <p className="text-slate-500">Visit any product on Amazon, Flipkart or other supported sites<br/>and click "Save & Compare" in the TrustLens badge.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[rgb(var(--color-background))]">
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6 lg:py-8 space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Saved Sellers
          </h1>
          <p className="mt-1 text-sm text-slate-500">{sellers.length} seller{sellers.length !== 1 ? 's' : ''} saved from extension</p>
        </header>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sellers.map((seller, i) => {
            const riskColor = getRiskColor(seller.riskLevel || 'MODERATE');
            const hasFlags = seller.totalFlags > 0;
            const hasPriceFlag = seller.priceFlags && seller.priceFlags.length > 0;

            return (
              <motion.div
                key={seller.sellerId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-5 hover:shadow-md transition-shadow"
              >
                {/* Header row */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{seller.marketplaceIcon || '🛒'}</span>
                      <span className="text-xs text-slate-400 uppercase tracking-wide">{seller.marketplace}</span>
                    </div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-50 truncate">{seller.name}</h3>
                    {seller.productName && (
                      <p className="text-xs text-slate-400 truncate mt-0.5">{seller.productName}</p>
                    )}
                  </div>
                  <div className={`text-2xl font-bold ml-3 ${riskColor.text}`}>
                    {seller.finalScore ?? '—'}
                  </div>
                </div>

                {/* Risk badge + grade */}
                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${riskColor.bg} ${riskColor.text} ${riskColor.border}`}>
                    {seller.riskLevel === 'LOW' ? '🟢' : seller.riskLevel === 'MODERATE' ? '🟡' : '🔴'} {seller.riskLevel} RISK
                  </span>
                  {seller.grade && (
                    <span className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-full font-medium">
                      Grade {seller.grade}
                    </span>
                  )}
                  {seller.trend && (
                    <span className="text-xs text-slate-400 flex items-center gap-0.5">
                      <TrendingUp className="w-3 h-3" /> {seller.trend}
                    </span>
                  )}
                </div>

                {/* Score breakdown bars */}
                {seller.breakdown && (
                  <div className="space-y-1.5 mb-3">
                    {Object.entries(seller.breakdown).slice(0, 4).map(([key, val]) => (
                      <div key={key} className="flex items-center gap-2">
                        <span className="text-xs text-slate-400 w-24 truncate">{val.label}</span>
                        <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-indigo-500"
                            style={{ width: `${val.score}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300 w-6 text-right">{val.score}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Flags */}
                {hasFlags && (
                  <div className="flex items-center gap-1.5 mb-3 p-2 bg-amber-50 rounded-lg border border-amber-200">
                    <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                    <span className="text-xs text-amber-700 font-medium">
                      {seller.totalFlags} suspicious pattern{seller.totalFlags !== 1 ? 's' : ''} — {seller.anomalyVerdict}
                    </span>
                  </div>
                )}

                {/* Price flag */}
                {hasPriceFlag && (
                  <div className="flex items-center gap-1.5 mb-3 p-2 bg-red-50 rounded-lg border border-red-200">
                    <DollarSign className="w-3 h-3 text-red-500 shrink-0" />
                    <span className="text-xs text-red-700 font-medium">
                      {seller.priceFlags[0].type.replace(/_/g, ' ')}
                    </span>
                  </div>
                )}

                {/* Price info */}
                {seller.priceRaw && (
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                    <span>Price when saved: <strong className="text-slate-700 dark:text-slate-300">{seller.priceRaw}</strong></span>
                    {seller.allTimeLow && <span>Low: {seller.allTimeLow}</span>}
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {seller.url && (
                    <a
                      href={seller.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      <ExternalLink className="w-3 h-3" /> View Product
                    </a>
                  )}
                  <button
                    onClick={() => user && removeSeller(user.uid, seller.sellerId)}
                    className="ml-auto flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}