// ─── PRICE TRACKER (reference; content.js inlines a self-contained copy) ───
// Tracks price per product over time using chrome.storage.local
// Key format: tl_price_{marketplace}_{productId}
// Value: array of { price, timestamp, currency } — max 90 entries (90 days if visited daily)

var PriceTracker = {

  // ── RECORD CURRENT PRICE ──────────────────────────────────────────────────
  recordPrice: function(marketplace, productId, currentPrice, currency, callback) {
    if (!productId || !currentPrice || isNaN(currentPrice)) {
      if (callback) callback(null);
      return;
    }
    var storageKey = 'tl_price_' + marketplace + '_' + productId;
    chrome.storage.local.get(storageKey, function(r) {
      var history = r[storageKey] || [];
      var now = Date.now();
      var todayStr = new Date().toDateString();

      var lastEntry = history[history.length - 1];
      if (lastEntry && new Date(lastEntry.timestamp).toDateString() === todayStr) {
        if (lastEntry.price !== currentPrice) {
          lastEntry.price = currentPrice;
          lastEntry.timestamp = now;
        }
      } else {
        history.push({ price: currentPrice, timestamp: now, currency: currency || 'USD' });
      }

      if (history.length > 90) history = history.slice(-90);

      var save = {};
      save[storageKey] = history;
      chrome.storage.local.set(save, function() {
        if (callback) callback(history);
      });
    });
  },

  // ── LOAD PRICE HISTORY ────────────────────────────────────────────────────
  loadHistory: function(marketplace, productId, callback) {
    if (!productId) { callback([]); return; }
    var storageKey = 'tl_price_' + marketplace + '_' + productId;
    chrome.storage.local.get(storageKey, function(r) {
      callback(r[storageKey] || []);
    });
  },

  // ── ANALYZE PRICE MANIPULATION ────────────────────────────────────────────
  analyzePriceManipulation: function(history, currentPrice, originalPrice, otherSellersData) {
    var result = {
      flags: [],
      score: 100,
      priceStatus: 'NORMAL',
      marketAvg: null,
      allTimeHigh: null,
      allTimeLow: null,
      trend: 'STABLE',
      trendPct: 0,
      sparklineData: []
    };

    if (!history || history.length === 0) {
      result.priceStatus = 'NEW';
      return result;
    }

    var recent = history.slice(-30);
    result.sparklineData = recent.map(function(h) {
      return { price: h.price, date: new Date(h.timestamp).toLocaleDateString('en-US',{month:'short',day:'numeric'}) };
    });

    var prices = history.map(function(h){ return h.price; }).filter(Boolean);
    if (prices.length === 0) return result;

    result.allTimeHigh = Math.max.apply(null, prices);
    result.allTimeLow  = Math.min.apply(null, prices);

    if (history.length >= 3) {
      var last14 = history.slice(-14);
      if (last14.length >= 3) {
        var maxInLast14 = Math.max.apply(null, last14.map(function(h){ return h.price; }));
        var first14Price = last14[0].price;
        var pctSpike = ((maxInLast14 - first14Price) / first14Price) * 100;

        if (pctSpike > 15 && currentPrice < maxInLast14 * 0.9) {
          result.flags.push({
            type: 'PRICE_SPIKE_BEFORE_DISCOUNT',
            severity: 'HIGH',
            description: 'Price was inflated by ' + Math.round(pctSpike) + '% before being "discounted" — classic fake sale trick',
            data: { spikePercent: Math.round(pctSpike), peakPrice: maxInLast14, currentPrice: currentPrice }
          });
          result.score -= 30;
          result.priceStatus = 'MANIPULATED';
        }
      }

      var oldest = history[0].price;
      var newest = history[history.length - 1].price;
      result.trendPct = Math.round(((newest - oldest) / oldest) * 100);
      if (result.trendPct > 5)       result.trend = 'RISING';
      else if (result.trendPct < -5) result.trend = 'FALLING';
      else                           result.trend = 'STABLE';
    }

    if (otherSellersData && otherSellersData.marketAvg && currentPrice) {
      var pctBelowMarket = ((otherSellersData.marketAvg - currentPrice) / otherSellersData.marketAvg) * 100;
      result.marketAvg = otherSellersData.marketAvg;
      if (pctBelowMarket > 40) {
        result.flags.push({
          type: 'SUSPICIOUSLY_LOW_PRICE',
          severity: 'HIGH',
          description: 'Price is ' + Math.round(pctBelowMarket) + '% below other sellers on this product — possible counterfeit',
          data: { pctBelowMarket: Math.round(pctBelowMarket), marketAvg: otherSellersData.marketAvg }
        });
        result.score -= 35;
        result.priceStatus = result.priceStatus === 'MANIPULATED' ? 'MANIPULATED' : 'SUSPICIOUS';
      } else if (pctBelowMarket > 20) {
        result.flags.push({
          type: 'LOW_PRICE_WARNING',
          severity: 'MODERATE',
          description: 'Price is ' + Math.round(pctBelowMarket) + '% below market average — verify authenticity',
          data: { pctBelowMarket: Math.round(pctBelowMarket) }
        });
        result.score -= 15;
      }
    }

    if (originalPrice && currentPrice && originalPrice > currentPrice) {
      var discountPct = ((originalPrice - currentPrice) / originalPrice) * 100;
      if (discountPct > 70) {
        result.flags.push({
          type: 'FAKE_MRP_INFLATION',
          severity: 'HIGH',
          description: 'Crossed-out "original" price implies ' + Math.round(discountPct) + '% discount — likely inflated MRP',
          data: { discountPct: Math.round(discountPct), originalPrice: originalPrice, currentPrice: currentPrice }
        });
        result.score -= 20;
        result.priceStatus = result.priceStatus === 'NORMAL' ? 'SUSPICIOUS' : result.priceStatus;
      } else if (discountPct > 50) {
        result.flags.push({
          type: 'HIGH_DISCOUNT_WARNING',
          severity: 'MODERATE',
          description: Math.round(discountPct) + '% discount on original price — verify this is not inflated MRP',
          data: { discountPct: Math.round(discountPct) }
        });
        result.score -= 10;
      }
    }

    result.score = Math.max(0, Math.min(100, result.score));
    return result;
  },

  // ── RENDER SPARKLINE SVG ──────────────────────────────────────────────────
  renderSparklineSVG: function(sparklineData, color, width, height) {
    width = width || 180;
    height = height || 40;
    color = color || '#6366f1';

    if (!sparklineData || sparklineData.length < 2) {
      return '<svg width="' + width + '" height="' + height + '"><text x="10" y="20" fill="#64748b" font-size="10">Not enough data</text></svg>';
    }

    var prices = sparklineData.map(function(d){ return d.price; });
    var minP = Math.min.apply(null, prices);
    var maxP = Math.max.apply(null, prices);
    var range = maxP - minP || 1;
    var padding = 4;

    var points = prices.map(function(p, i) {
      var x = padding + (i / (prices.length - 1)) * (width - padding * 2);
      var y = (height - padding) - ((p - minP) / range) * (height - padding * 2);
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');

    var firstX = padding;
    var lastX = (width - padding).toFixed(1);
    var bottomY = (height - padding);
    var areaPoints = padding + ',' + bottomY + ' ' + points + ' ' + lastX + ',' + bottomY;

    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="tlSparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.03"/>
        </linearGradient>
      </defs>
      <polygon points="${areaPoints}" fill="url(#tlSparkFill)"/>
      <polyline points="${points}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${parseFloat(lastX)}" cy="${parseFloat(points.split(' ').pop().split(',')[1])}" r="2.5" fill="${color}"/>
    </svg>`;
  },

  // ── CURRENCY SYMBOL DETECTION ─────────────────────────────────────────────
  detectCurrency: function(priceRaw) {
    if (!priceRaw) return 'USD';
    if (/₹/.test(priceRaw)) return 'INR';
    if (/£/.test(priceRaw)) return 'GBP';
    if (/€/.test(priceRaw)) return 'EUR';
    if (/\$/.test(priceRaw)) return 'USD';
    if (/¥/.test(priceRaw)) return 'JPY';
    return 'USD';
  }
};
