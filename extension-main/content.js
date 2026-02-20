(function() {
  'use strict';

  // ─── SUPPORTED SITES REGISTRY ──────────────────────────────────────────────
  var SUPPORTED_SITES = {
    "amazon.in":       { name:"Amazon India",    type:"amazon",    icon:"🛒" },
    "amazon.com":      { name:"Amazon US",        type:"amazon",    icon:"🛒" },
    "amazon.co.uk":    { name:"Amazon UK",        type:"amazon",    icon:"🛒" },
    "amazon.de":       { name:"Amazon Germany",   type:"amazon",    icon:"🛒" },
    "amazon.fr":       { name:"Amazon France",    type:"amazon",    icon:"🛒" },
    "amazon.ca":       { name:"Amazon Canada",    type:"amazon",    icon:"🛒" },
    "amazon.com.au":   { name:"Amazon Australia", type:"amazon",    icon:"🛒" },
    "flipkart.com":    { name:"Flipkart",         type:"flipkart",  icon:"🛍️" },
    "myntra.com":      { name:"Myntra",           type:"myntra",    icon:"👗" },
    "meesho.com":      { name:"Meesho",           type:"meesho",    icon:"🏪" },
    "snapdeal.com":    { name:"Snapdeal",         type:"snapdeal",  icon:"🎯" },
    "ajio.com":        { name:"Ajio",             type:"ajio",      icon:"👔" },
    "nykaa.com":       { name:"Nykaa",            type:"nykaa",     icon:"💄" },
    "ebay.com":        { name:"eBay US",          type:"ebay",      icon:"🔨" },
    "ebay.co.uk":      { name:"eBay UK",          type:"ebay",      icon:"🔨" },
    "walmart.com":     { name:"Walmart",          type:"walmart",   icon:"🏬" },
    "etsy.com":        { name:"Etsy",             type:"etsy",      icon:"🎨" },
    "bestbuy.com":     { name:"Best Buy",         type:"bestbuy",   icon:"💻" },
    "target.com":      { name:"Target",           type:"target",    icon:"🎯" },
    "newegg.com":      { name:"Newegg",           type:"newegg",    icon:"🖥️" },
    "shopee.com":      { name:"Shopee",           type:"shopee",    icon:"🛒" },
    "lazada.com":      { name:"Lazada",           type:"lazada",    icon:"📦" },
    "aliexpress.com":  { name:"AliExpress",       type:"aliexpress",icon:"🌐" },
    "temu.com":        { name:"Temu",             type:"temu",      icon:"🎁" },
    "shein.com":       { name:"Shein",            type:"shein",     icon:"👗" },
    "noon.com":        { name:"Noon",             type:"noon",      icon:"☀️" },
    "namshi.com":      { name:"Namshi",           type:"namshi",    icon:"👠" },
    "zalando.com":     { name:"Zalando",          type:"zalando",   icon:"👟" },
    "otto.de":         { name:"Otto",             type:"otto",      icon:"🏪" },
    "cdiscount.com":   { name:"Cdiscount",        type:"cdiscount", icon:"💰" },
    "rakuten.com":     { name:"Rakuten",          type:"rakuten",   icon:"🛍️" },
    "jd.com":          { name:"JD.com",           type:"jd",        icon:"🏪" },
    "indiamart.com":   { name:"IndiaMart",        type:"indiamart", icon:"🏭" }
  };

  function detectSite(hostname) {
    for (var domain in SUPPORTED_SITES) {
      if (hostname.endsWith(domain)) return { domain: domain, config: SUPPORTED_SITES[domain] };
    }
    return null;
  }

  function isProductPage(url, siteType) {
    var productPatterns = {
      amazon:     [/\/dp\/[A-Z0-9]{10}/i, /\/gp\/product\//, /\/gp\/aw\/d\//],
      flipkart:   [/\/p\/[a-z0-9]+/i, /itm[a-z0-9]+/i],
      myntra:     [/\/[a-z-]+-\d+\/buy/i],
      ebay:       [/\/itm\/\d+/, /\/i\.html/],
      walmart:    [/\/ip\/[^\/]+\/\d+/],
      etsy:       [/\/listing\/\d+/],
      aliexpress: [/\/item\/\d+\.html/],
      shopee:     [/\/product\/\d+\/\d+/],
      default:    [/\/product\//, /\/p\//, /\/item\//, /\/detail\//]
    };
    var patterns = productPatterns[siteType] || productPatterns.default;
    return patterns.some(function(p) { return p.test(url); });
  }

  // ─── DOM SCRAPER ────────────────────────────────────────────────────────────
  var DOMScraper = {

    scrapeAmazon: function() {
      var data = {};
      // Seller name
      var sellerEl = document.querySelector('#sellerProfileTriggerId') ||
                     document.querySelector('#merchant-info a') ||
                     document.querySelector('.tabular-buybox-text[tabindex="0"]') ||
                     document.querySelector('#bylineInfo');
      data.sellerName = sellerEl ? sellerEl.textContent.trim() : null;

      // Seller ID
      var sellerLink = document.querySelector('a[href*="/sp?seller="]') ||
                       document.querySelector('a[href*="seller="]');
      if (sellerLink) {
        var m = sellerLink.href.match(/seller=([A-Z0-9]+)/i);
        data.sellerId = m ? m[1] : null;
        data.sellerProfileUrl = sellerLink.href;
      }

      // Rating
      var ratingEl = document.querySelector('#acrPopover') ||
                     document.querySelector('[data-hook="rating-out-of-text"]');
      if (ratingEl) {
        var rt = ratingEl.getAttribute('title') || ratingEl.textContent;
        var rm = rt.match(/(\d+\.?\d*)/);
        data.productRating = rm ? parseFloat(rm[1]) : null;
      }

      // Review count
      var rcEl = document.querySelector('#acrCustomerReviewText') ||
                 document.querySelector('[data-hook="total-review-count"]');
      if (rcEl) {
        data.totalReviews = parseInt(rcEl.textContent.replace(/[^0-9,]/g,'').replace(/,/g,'')) || 0;
      }

      // Star breakdown
      data.starBreakdown = {};
      document.querySelectorAll('.a-histogram-row').forEach(function(row) {
        var starLabel = row.querySelector('.a-nowrap');
        var pctEl = row.querySelector('.a-text-right');
        if (starLabel && pctEl) {
          var star = starLabel.textContent.trim().match(/(\d)/);
          var pct = pctEl.textContent.trim().match(/(\d+)%/);
          if (star && pct) data.starBreakdown[star[1] + 'star'] = parseInt(pct[1]);
        }
      });

      // Fulfillment
      var fEl = document.querySelector('#merchant-info') || document.querySelector('.tabular-buybox-text');
      var fText = fEl ? fEl.textContent : '';
      data.fulfilledByAmazon = /fulfilled by amazon|ships from.*amazon/i.test(fText);
      data.soldByAmazon = /sold by amazon/i.test(fText);

      // Ships from / Sold by
      document.querySelectorAll('.tabular-buybox-text').forEach(function(row) {
        var label = row.previousElementSibling;
        if (label) {
          var lt = label.textContent.toLowerCase();
          if (lt.includes('ships from')) data.shipsFrom = row.textContent.trim();
          if (lt.includes('sold by')) data.soldBy = row.textContent.trim();
        }
      });

      // Badges
      data.isAmazonChoice = !!document.querySelector('.ac-badge-wrapper, [data-cel-widget*="amazons-choice"]');
      data.isBestSeller = !!document.querySelector('#bestsellers-rank, .bestseller-badge');

      // ASIN
      var asinM = window.location.pathname.match(/\/dp\/([A-Z0-9]{10})/i);
      data.asin = asinM ? asinM[1] : null;

      // Product name
      var titleEl = document.querySelector('#productTitle');
      data.productName = titleEl ? titleEl.textContent.trim().substring(0, 120) : null;

      // ── PRICE ──────────────────────────────────────────────────────────────
      var priceWhole = document.querySelector('.a-price-whole');
      var priceFrac = document.querySelector('.a-price-fraction');
      if (priceWhole) {
        var pw = priceWhole.textContent.replace(/[^0-9]/g,'');
        var pf = priceFrac ? priceFrac.textContent.replace(/[^0-9]/g,'') : '00';
        data.currentPrice = parseFloat(pw + '.' + pf);
        data.priceRaw = priceWhole.textContent.trim() + (priceFrac ? priceFrac.textContent.trim() : '');
      }
      if (!data.currentPrice) {
        var offEl = document.querySelector('#corePrice_desktop .a-offscreen') ||
                    document.querySelector('#corePriceDisplay_desktop_feature_div .a-offscreen') ||
                    document.querySelector('.a-offscreen');
        if (offEl) {
          data.currentPrice = parseFloat(offEl.textContent.replace(/[^0-9.]/g,'')) || null;
          data.priceRaw = offEl.textContent.trim();
        }
      }

      // ── ORIGINAL / CROSSED-OUT PRICE ─────────────────────────────────────
      var origEl = document.querySelector('.a-price[data-a-strike="true"] .a-offscreen') ||
                   document.querySelector('.basisPrice .a-offscreen') ||
                   document.querySelector('#listPrice') ||
                   document.querySelector('.a-text-strike');
      if (origEl) {
        data.originalPrice = parseFloat(origEl.textContent.replace(/[^0-9.]/g,'')) || null;
        data.originalPriceRaw = origEl.textContent.trim();
      }

      // ── FREQUENTLY RETURNED ITEM ──────────────────────────────────────────
      data.frequentlyReturned = false;
      data.frequentlyReturnedText = null;
      var retBanner = document.querySelector('[data-feature-name="productAlert"] .a-alert-content') ||
                      document.querySelector('#productAlert .a-alert-content');
      if (retBanner) {
        var rb = retBanner.textContent.toLowerCase();
        if (rb.includes('frequently returned') || rb.includes('high return rate')) {
          data.frequentlyReturned = true;
          data.frequentlyReturnedText = retBanner.textContent.trim();
        }
      }
      if (!data.frequentlyReturned) {
        var bodyText = document.body.innerText || '';
        if (/frequently returned item|this item has a high return rate/i.test(bodyText)) {
          data.frequentlyReturned = true;
          var retM = bodyText.match(/(frequently returned item[^\n.]*|this item has a high return rate[^\n.]*)/i);
          data.frequentlyReturnedText = retM ? retM[0].trim() : 'High return rate detected';
        }
      }

      // ── CUSTOMERS SAY AI SUMMARY ──────────────────────────────────────────
      var csEl = document.querySelector('[data-hook="cr-insights-widget-review-content"]') ||
                 document.querySelector('.cr-lighthouse-text') ||
                 document.querySelector('#cr-lighthouse-widget-content p');
      data.customersSayText = csEl ? csEl.textContent.trim().substring(0, 600) : null;

      // ── VISIBLE REVIEWS ───────────────────────────────────────────────────
      data.visibleReviews = [];
      document.querySelectorAll('[data-hook="review"]').forEach(function(rev, i) {
        if (i >= 10) return;
        var dateEl = rev.querySelector('[data-hook="review-date"]');
        var bodyEl = rev.querySelector('[data-hook="review-body"]');
        var rEl = rev.querySelector('[data-hook="review-star-rating"] .a-icon-alt');
        var verEl = rev.querySelector('[data-hook="avp-badge"]');
        data.visibleReviews.push({
          date: dateEl ? dateEl.textContent.trim() : null,
          text: bodyEl ? bodyEl.textContent.trim().substring(0, 300) : null,
          rating: rEl ? parseFloat(rEl.textContent) : null,
          verified: !!verEl
        });
      });
      if (data.visibleReviews.length > 0) {
        var verified = data.visibleReviews.filter(function(r){ return r.verified; }).length;
        data.verifiedRatio = verified / data.visibleReviews.length;
      }

      data.marketplace = 'amazon';
      return data;
    },

    scrapeFlipkart: function() {
      var data = {};
      var sellerEl = document.querySelector('#sellerName span') ||
                     document.querySelector('._2crp98 a') ||
                     document.querySelector('[class*="sellerName"]');
      data.sellerName = sellerEl ? sellerEl.textContent.trim() : null;

      var ratingEl = document.querySelector('._1lRcqv ._3LWZlK') || document.querySelector('div._3LWZlK');
      data.productRating = ratingEl ? parseFloat(ratingEl.textContent) : null;

      var revEl = document.querySelector('._2_R_DZ span');
      if (revEl) {
        var m = revEl.textContent.match(/([\d,]+)/);
        data.totalReviews = m ? parseInt(m[1].replace(/,/g,'')) : 0;
      }

      var priceEl = document.querySelector('._30jeq3._16Jk6d') || document.querySelector('._30jeq3');
      if (priceEl) {
        data.priceRaw = priceEl.textContent.trim();
        data.currentPrice = parseFloat(priceEl.textContent.replace(/[^0-9.]/g,'')) || null;
      }
      var origEl = document.querySelector('._3I9_wc._2p6lqe') || document.querySelector('._27UcVY');
      if (origEl) {
        data.originalPrice = parseFloat(origEl.textContent.replace(/[^0-9.]/g,'')) || null;
        data.originalPriceRaw = origEl.textContent.trim();
      }

      data.starBreakdown = {};
      document.querySelectorAll('._3c3Px5').forEach(function(row) {
        var label = row.querySelector('._1GVME4');
        var count = row.querySelector('._1Hq_jU');
        if (label && count) {
          data.starBreakdown[label.textContent.trim() + 'star'] = parseInt(count.textContent.replace(/[^0-9]/g,'')) || 0;
        }
      });

      data.isAssured = !!document.querySelector('._2u9uOA, [class*="fAssured"]');
      var sellerLink = document.querySelector('a[href*="/seller/"]');
      if (sellerLink) {
        data.sellerProfileUrl = sellerLink.href;
        var idM = sellerLink.href.match(/\/seller\/([^?]+)/);
        data.sellerId = idM ? idM[1] : null;
      }

      var titleEl = document.querySelector('.B_NuCI');
      data.productName = titleEl ? titleEl.textContent.trim().substring(0, 120) : null;
      data.frequentlyReturned = false;
      data.frequentlyReturnedText = null;

      data.visibleReviews = [];
      document.querySelectorAll('._6K-7Co').forEach(function(rev, i) {
        if (i >= 10) return;
        var rEl = rev.closest('[class*="review"]') ? rev.closest('[class*="review"]').querySelector('._3LWZlK') : null;
        data.visibleReviews.push({
          text: rev.textContent.trim().substring(0, 300),
          rating: rEl ? parseFloat(rEl.textContent) : null,
          verified: true
        });
      });

      data.marketplace = 'flipkart';
      return data;
    },

    scrapeEbay: function() {
      var data = {};
      var sellerEl = document.querySelector('.x-sellercard-atf__info__about-seller a') ||
                     document.querySelector('#RightSummaryPanel .mbg-nw a');
      data.sellerName = sellerEl ? sellerEl.textContent.trim() : null;
      var fbEl = document.querySelector('[data-testid="feedback-score"]') || document.querySelector('.mbg-l');
      data.feedbackScore = fbEl ? parseInt(fbEl.textContent.replace(/[^0-9]/g,'')) : null;
      var ppEl = document.querySelector('.ux-textspans--POSITIVE');
      data.positivePercent = ppEl ? parseFloat(ppEl.textContent) : null;
      var rEl = document.querySelector('.x-star-rating .ux-textspans--SECONDARY');
      data.productRating = rEl ? parseFloat(rEl.textContent) : null;
      var prEl = document.querySelector('.x-price-primary .ux-textspans') || document.querySelector('#prcIsum');
      if (prEl) {
        data.priceRaw = prEl.textContent.trim();
        data.currentPrice = parseFloat(prEl.textContent.replace(/[^0-9.]/g,'')) || null;
      }
      data.frequentlyReturned = false;
      data.frequentlyReturnedText = null;
      data.marketplace = 'ebay';
      return data;
    },

    scrapeWalmart: function() {
      var data = {};
      var sellerEl = document.querySelector('[itemprop="seller"] [itemprop="name"]') ||
                     document.querySelector('[data-testid="product-seller-info"] a');
      data.sellerName = sellerEl ? sellerEl.textContent.trim() : null;
      var rEl = document.querySelector('[itemprop="ratingValue"]');
      data.productRating = rEl ? parseFloat(rEl.getAttribute('content') || rEl.textContent) : null;
      var prEl = document.querySelector('[itemprop="price"]');
      if (prEl) data.currentPrice = parseFloat(prEl.getAttribute('content') || prEl.textContent.replace(/[^0-9.]/g,'')) || null;
      data.frequentlyReturned = false;
      data.frequentlyReturnedText = null;
      data.marketplace = 'walmart';
      return data;
    },

    scrapeEtsy: function() {
      var data = {};
      var sellerEl = document.querySelector('.wt-text-body-01 a[href*="/shop/"]') ||
                     document.querySelector('[data-shop-name]');
      data.sellerName = sellerEl ? (sellerEl.dataset.shopName || sellerEl.textContent.trim()) : null;
      var rEl = document.querySelector('.wt-badge--rating, [data-rating]');
      data.productRating = rEl ? parseFloat(rEl.textContent) : null;
      var prEl = document.querySelector('[data-testid="price-only"] .currency-value');
      if (prEl) data.currentPrice = parseFloat(prEl.textContent.replace(/[^0-9.]/g,'')) || null;
      data.frequentlyReturned = false;
      data.frequentlyReturnedText = null;
      data.marketplace = 'etsy';
      return data;
    },

    scrapeAliExpress: function() {
      var data = {};
      var sellerEl = document.querySelector('.shop-name a') || document.querySelector('[class*="shopName"]');
      data.sellerName = sellerEl ? sellerEl.textContent.trim() : null;
      var ppEl = document.querySelector('[class*="positiveRate"]');
      data.positivePercent = ppEl ? parseFloat(ppEl.textContent) : null;
      var rEl = document.querySelector('[class*="productStar"]') || document.querySelector('.overview-rating-average');
      data.productRating = rEl ? parseFloat(rEl.textContent) : null;
      var prEl = document.querySelector('[class*="price--currentPriceText"]') || document.querySelector('.product-price-current');
      if (prEl) data.currentPrice = parseFloat(prEl.textContent.replace(/[^0-9.]/g,'')) || null;
      data.frequentlyReturned = false;
      data.frequentlyReturnedText = null;
      data.marketplace = 'aliexpress';
      return data;
    },

    scrapeGeneric: function() {
      var data = {};
      document.querySelectorAll('script[type="application/ld+json"]').forEach(function(script) {
        try {
          var json = JSON.parse(script.textContent);
          var items = Array.isArray(json) ? json : [json];
          items.forEach(function(item) {
            if (item['@type'] === 'Product') {
              data.productName = item.name;
              if (item.aggregateRating) {
                data.productRating = parseFloat(item.aggregateRating.ratingValue) || null;
                data.totalReviews = parseInt(item.aggregateRating.reviewCount) || 0;
              }
              if (item.offers) {
                var offers = Array.isArray(item.offers) ? offers[0] : item.offers;
                data.sellerName = offers.seller && offers.seller.name ? offers.seller.name : null;
                data.currentPrice = parseFloat(offers.price) || null;
              }
            }
          });
        } catch(e) {}
      });
      var snMeta = document.querySelector('meta[property="og:site_name"]');
      if (!data.sellerName && snMeta) data.sellerName = snMeta.getAttribute('content');
      data.frequentlyReturned = false;
      data.frequentlyReturnedText = null;
      data.marketplace = 'generic';
      return data;
    },

    scrape: function(siteType) {
      try {
        switch(siteType) {
          case 'amazon':    return this.scrapeAmazon();
          case 'flipkart':  return this.scrapeFlipkart();
          case 'ebay':      return this.scrapeEbay();
          case 'walmart':   return this.scrapeWalmart();
          case 'etsy':      return this.scrapeEtsy();
          case 'aliexpress':return this.scrapeAliExpress();
          default:          return this.scrapeGeneric();
        }
      } catch(e) {
        console.error('[TrustLens] Scrape error:', e);
        return { error: e.message, marketplace: siteType, frequentlyReturned: false };
      }
    }
  };

  // ─── PRICE TRACKER ──────────────────────────────────────────────────────────
  var PriceTracker = {

    recordPrice: function(marketplace, productId, currentPrice, currency, callback) {
      if (!productId || !currentPrice || isNaN(currentPrice)) { if (callback) callback(null); return; }
      var key = 'tl_price_' + marketplace + '_' + productId;
      chrome.storage.local.get(key, function(r) {
        var history = r[key] || [];
        var now = Date.now();
        var todayStr = new Date().toDateString();
        var last = history[history.length - 1];
        if (last && new Date(last.timestamp).toDateString() === todayStr) {
          if (last.price !== currentPrice) { last.price = currentPrice; last.timestamp = now; }
        } else {
          history.push({ price: currentPrice, timestamp: now, currency: currency || 'USD' });
        }
        if (history.length > 90) history = history.slice(-90);
        var save = {}; save[key] = history;
        chrome.storage.local.set(save, function() { if (callback) callback(history); });
      });
    },

    loadHistory: function(marketplace, productId, callback) {
      if (!productId) { callback([]); return; }
      var key = 'tl_price_' + marketplace + '_' + productId;
      chrome.storage.local.get(key, function(r) { callback(r[key] || []); });
    },

    analyzePriceManipulation: function(history, currentPrice, originalPrice, otherSellersData) {
      var result = {
        flags: [], score: 100, priceStatus: 'NORMAL',
        marketAvg: null, allTimeHigh: null, allTimeLow: null,
        trend: 'STABLE', trendPct: 0, sparklineData: []
      };
      if (!history || history.length === 0) { result.priceStatus = 'NEW'; return result; }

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
          var maxIn14 = Math.max.apply(null, last14.map(function(h){ return h.price; }));
          var first14 = last14[0].price;
          var spike = ((maxIn14 - first14) / first14) * 100;
          if (spike > 15 && currentPrice < maxIn14 * 0.9) {
            result.flags.push({ type:'PRICE_SPIKE_BEFORE_DISCOUNT', severity:'HIGH',
              description:'Price inflated by ' + Math.round(spike) + '% before being discounted — fake sale signal',
              data:{ spikePercent:Math.round(spike), peakPrice:maxIn14, currentPrice:currentPrice }
            });
            result.score -= 30; result.priceStatus = 'MANIPULATED';
          }
        }
        var oldest = history[0].price, newest = history[history.length-1].price;
        result.trendPct = Math.round(((newest - oldest) / oldest) * 100);
        result.trend = result.trendPct > 5 ? 'RISING' : result.trendPct < -5 ? 'FALLING' : 'STABLE';
      }

      if (otherSellersData && otherSellersData.marketAvg && currentPrice) {
        var pctBelow = ((otherSellersData.marketAvg - currentPrice) / otherSellersData.marketAvg) * 100;
        result.marketAvg = otherSellersData.marketAvg;
        if (pctBelow > 40) {
          result.flags.push({ type:'SUSPICIOUSLY_LOW_PRICE', severity:'HIGH',
            description:'Price is ' + Math.round(pctBelow) + '% below other sellers — possible counterfeit',
            data:{ pctBelowMarket:Math.round(pctBelow), marketAvg:otherSellersData.marketAvg }
          });
          result.score -= 35;
          result.priceStatus = result.priceStatus === 'MANIPULATED' ? 'MANIPULATED' : 'SUSPICIOUS';
        } else if (pctBelow > 20) {
          result.flags.push({ type:'LOW_PRICE_WARNING', severity:'MODERATE',
            description:'Price is ' + Math.round(pctBelow) + '% below market average — verify authenticity' });
          result.score -= 15;
        }
      }

      if (originalPrice && currentPrice && originalPrice > currentPrice) {
        var discPct = ((originalPrice - currentPrice) / originalPrice) * 100;
        if (discPct > 70) {
          result.flags.push({ type:'FAKE_MRP_INFLATION', severity:'HIGH',
            description:'Crossed-out price implies ' + Math.round(discPct) + '% discount — likely inflated MRP',
            data:{ discountPct:Math.round(discPct), originalPrice:originalPrice }
          });
          result.score -= 20;
          if (result.priceStatus === 'NORMAL') result.priceStatus = 'SUSPICIOUS';
        } else if (discPct > 50) {
          result.flags.push({ type:'HIGH_DISCOUNT_WARNING', severity:'MODERATE',
            description:Math.round(discPct) + '% discount — verify MRP is not inflated' });
          result.score -= 10;
        }
      }

      result.score = Math.max(0, Math.min(100, result.score));
      return result;
    },

    renderSparklineSVG: function(sparklineData, color, width, height) {
      width = width || 180; height = height || 40; color = color || '#6366f1';
      if (!sparklineData || sparklineData.length < 2) {
        return '<svg width="' + width + '" height="' + height + '"><text x="10" y="20" fill="#64748b" font-size="10">Tracking started today</text></svg>';
      }
      var prices = sparklineData.map(function(d){ return d.price; });
      var minP = Math.min.apply(null, prices), maxP = Math.max.apply(null, prices);
      var range = maxP - minP || 1;
      var pad = 4;
      var points = prices.map(function(p, i) {
        var x = pad + (i / (prices.length - 1)) * (width - pad * 2);
        var y = (height - pad) - ((p - minP) / range) * (height - pad * 2);
        return x.toFixed(1) + ',' + y.toFixed(1);
      }).join(' ');
      var lastX = (width - pad).toFixed(1);
      var lastY = ((height - pad) - ((prices[prices.length-1] - minP) / range) * (height - pad * 2)).toFixed(1);
      var area = pad + ',' + (height - pad) + ' ' + points + ' ' + lastX + ',' + (height - pad);
      return '<svg width="' + width + '" height="' + height + '" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="tlSpk" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="' + color + '" stop-opacity="0.25"/>' +
        '<stop offset="100%" stop-color="' + color + '" stop-opacity="0.03"/></linearGradient></defs>' +
        '<polygon points="' + area + '" fill="url(#tlSpk)"/>' +
        '<polyline points="' + points + '" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<circle cx="' + lastX + '" cy="' + lastY + '" r="2.5" fill="' + color + '"/>' +
        '</svg>';
    },

    detectCurrency: function(priceRaw) {
      if (!priceRaw) return 'USD';
      if (/₹/.test(priceRaw)) return 'INR';
      if (/£/.test(priceRaw)) return 'GBP';
      if (/€/.test(priceRaw)) return 'EUR';
      if (/¥/.test(priceRaw)) return 'JPY';
      return 'USD';
    }
  };

  // ─── RETURN ANALYZER ────────────────────────────────────────────────────────
  var ReturnAnalyzer = {
    RETURN_CATEGORIES: {
      'SIZE_FIT':    { label:'Size/Fit Issues',   icon:'📏', keywords:['size','fit','small','large','tight','loose','narrow','wide','too big','too small'] },
      'QUALITY':     { label:'Poor Quality',       icon:'⚠️', keywords:['quality','cheap','broke','broken','defect','flimsy','poor','bad','inferior'] },
      'COUNTERFEIT': { label:'Fake/Counterfeit',   icon:'🚫', keywords:['fake','counterfeit','replica','not genuine','not original','knockoff','not authentic'] },
      'NOT_AS_DESC': { label:'Not As Described',   icon:'📋', keywords:['not as described','different','wrong','misleading','not what','not match','inaccurate'] },
      'DAMAGED':     { label:'Arrived Damaged',    icon:'📦', keywords:['damaged','broken','cracked','bent','scratched','dented','arrived broken'] },
      'PERFORMANCE': { label:'Performance Issues', icon:'⚡', keywords:['does not work','doesnt work','stopped working','malfunction','not working','dead on arrival'] }
    },

    analyzeLocally: function(customersSayText, visibleReviews) {
      var result = { detectedCategories:[], riskLevel:'LOW', primaryConcern:null, localAnalysis:true };
      var combinedText = (customersSayText || '').toLowerCase() + ' ';
      if (visibleReviews) visibleReviews.forEach(function(r){ if (r.text) combinedText += r.text.toLowerCase() + ' '; });
      if (!combinedText.trim()) return result;
      var categoryScores = {};
      for (var cat in ReturnAnalyzer.RETURN_CATEGORIES) {
        var hits = ReturnAnalyzer.RETURN_CATEGORIES[cat].keywords.filter(function(kw){ return combinedText.includes(kw); }).length;
        if (hits > 0) categoryScores[cat] = hits;
      }
      var sorted = Object.keys(categoryScores).sort(function(a,b){ return categoryScores[b]-categoryScores[a]; });
      result.detectedCategories = sorted.slice(0,3).map(function(cat) {
        return { category:cat, label:ReturnAnalyzer.RETURN_CATEGORIES[cat].label,
                 icon:ReturnAnalyzer.RETURN_CATEGORIES[cat].icon, hits:categoryScores[cat] };
      });
      if (result.detectedCategories.length > 0) {
        result.primaryConcern = result.detectedCategories[0];
        var p = result.detectedCategories[0].category;
        result.riskLevel = (p === 'COUNTERFEIT' || p === 'NOT_AS_DESC') ? 'HIGH' : (p === 'QUALITY' || p === 'PERFORMANCE') ? 'MODERATE' : 'LOW';
      }
      return result;
    },

    buildReturnAnalysisPrompt: function(customersSayText, visibleReviews, frequentlyReturnedText) {
      var texts = (visibleReviews||[]).filter(function(r){ return r.text; }).slice(0,6)
        .map(function(r,i){ return (i+1) + '. [' + (r.rating||'?') + '★] ' + r.text.substring(0,200); }).join('\n');
      return 'Analyze this product review data and classify the PRIMARY return reasons.\n\n' +
        (frequentlyReturnedText ? 'Platform warning: "' + frequentlyReturnedText + '"\n\n' : '') +
        (customersSayText ? 'Amazon customers say: ' + customersSayText + '\n\n' : '') +
        (texts ? 'Sample reviews:\n' + texts + '\n\n' : '') +
        'Respond ONLY with valid JSON, no markdown:\n' +
        '{"primaryReturnReason":"SIZE_FIT|QUALITY|COUNTERFEIT|NOT_AS_DESC|DAMAGED|PERFORMANCE|NONE",' +
        '"isCounterfeitRisk":false,"returnRiskLevel":"LOW|MODERATE|HIGH",' +
        '"summary":"one sentence","buyerWarning":"one sentence or null"}';
    },

    mergeResults: function(localResult, aiResult) {
      if (!aiResult || !aiResult.primaryReturnReason) return localResult;
      var cats = ReturnAnalyzer.RETURN_CATEGORIES;
      return {
        detectedCategories: localResult.detectedCategories,
        riskLevel: aiResult.returnRiskLevel || localResult.riskLevel,
        primaryConcern: aiResult.primaryReturnReason !== 'NONE' ? {
          category: aiResult.primaryReturnReason,
          label: (cats[aiResult.primaryReturnReason]||{}).label || aiResult.primaryReturnReason,
          icon: (cats[aiResult.primaryReturnReason]||{}).icon || '⚠️'
        } : null,
        summary: aiResult.summary || null,
        buyerWarning: aiResult.buyerWarning || null,
        isCounterfeitRisk: aiResult.isCounterfeitRisk || false,
        aiEnhanced: true
      };
    }
  };

  // ─── ANOMALY DETECTOR ────────────────────────────────────────────────────────
  var AnomalyDetector = {

    analyzeRatingDistribution: function(starBreakdown) {
      var result = { score:100, flags:[], distributionType:'normal' };
      var keys = Object.keys(starBreakdown);
      if (keys.length < 3) return result;
      var total = 0, dist = {'1':0,'2':0,'3':0,'4':0,'5':0};
      keys.forEach(function(k){ var s = k.replace('star',''); dist[s] = starBreakdown[k]||0; total += dist[s]; });
      if (total === 0) return result;
      var props = {};
      for (var s in dist) { props[s] = dist[s] / total; }
      if (props['5'] > 0.85 && (props['2']+props['3']+props['4']) < 0.08) {
        result.flags.push({ type:'EXTREME_5_STAR_SPIKE', severity:'HIGH',
          description:Math.round(props['5']*100) + '% five-star reviews with almost no mid-range ratings' });
        result.score -= 30;
      }
      if (props['5'] > 0.60 && props['1'] > 0.10 && (props['2']+props['3']+props['4']) < 0.15) {
        result.flags.push({ type:'BIMODAL_DISTRIBUTION', severity:'HIGH',
          description:'Polarized ratings suggest review manipulation' });
        result.score -= 25; result.distributionType = 'bimodal';
      }
      if (props['5'] > 0.95 && total > 100) {
        result.flags.push({ type:'IMPLAUSIBLY_PERFECT', severity:'MODERATE',
          description:'Over 95% five-star ratings is statistically abnormal' });
        result.score -= 15;
      }
      if (total > 50 && props['2'] < 0.02 && props['3'] < 0.02) {
        result.flags.push({ type:'MISSING_MID_RATINGS', severity:'MODERATE',
          description:'Abnormally few 2-3 star reviews — possible manipulation' });
        result.score -= 10;
      }
      var expected = {'5':0.65,'4':0.20,'3':0.08,'2':0.04,'1':0.03};
      var chi = 0;
      for (var star in expected) { var obs = props[star]||0; chi += Math.pow(obs-expected[star],2)/expected[star]; }
      if (chi > 20 && props['5'] > 0.80) {
        result.flags.push({ type:'ABNORMAL_CHI_SQUARE', severity:'MODERATE',
          description:'Rating distribution deviates significantly (χ²='+chi.toFixed(1)+')' });
        result.score -= 10;
      }
      result.score = Math.max(0, Math.min(100, result.score));
      return result;
    },

    analyzeReviewDates: function(reviews) {
      var result = { score:100, flags:[], burstDetected:false };
      var dates = reviews.filter(function(r){ return r.date; }).map(function(r) {
        return new Date(r.date.replace(/Reviewed in [A-Za-z]+ on /i,''));
      }).filter(function(d){ return !isNaN(d.getTime()); });
      if (dates.length < 3) return result;
      dates.sort(function(a,b){ return a-b; });
      var BURST = 72 * 60 * 60 * 1000;
      var maxCluster = 1;
      for (var i=0;i<dates.length;i++) {
        var cluster=1;
        for (var j=i+1;j<dates.length;j++) { if (dates[j]-dates[i]<=BURST) cluster++; else break; }
        maxCluster = Math.max(maxCluster, cluster);
      }
      if (maxCluster >= 3 && dates.length >= 5 && maxCluster/dates.length > 0.5) {
        result.burstDetected = true;
        result.flags.push({ type:'REVIEW_BURST', severity:'HIGH',
          description:maxCluster + ' reviews posted within 72 hours — suspected coordinated campaign' });
        result.score -= 35;
      }
      result.score = Math.max(0, result.score);
      return result;
    },

    analyzeReviewText: function(reviews) {
      var result = { score:100, flags:[], repetitiveLanguage:false };
      var texts = reviews.filter(function(r){ return r.text && r.text.length>20; }).map(function(r){ return r.text.toLowerCase(); });
      if (texts.length < 3) return result;

      function tokenize(t){ return t.split(/\s+/).filter(function(w){ return w.length>3; }); }
      function jaccard(a,b) {
        var sa=new Set(tokenize(a)), sb=new Set(tokenize(b));
        var inter=new Set([...sa].filter(function(x){ return sb.has(x); }));
        var union=new Set([...sa,...sb]);
        return union.size===0?0:inter.size/union.size;
      }

      var highSim=0, total=0;
      for (var i=0;i<texts.length;i++) {
        for (var j=i+1;j<texts.length;j++) { if (jaccard(texts[i],texts[j])>0.4) highSim++; total++; }
      }
      if (total>0 && highSim/total>0.3) {
        result.repetitiveLanguage=true;
        result.flags.push({ type:'REPETITIVE_LANGUAGE', severity:'HIGH',
          description:'Multiple reviews share suspiciously similar phrasing — possible fake reviews' });
        result.score-=30;
      }
      var short=texts.filter(function(t){ return tokenize(t).length<8; });
      if (texts.length>0 && short.length/texts.length>0.6) {
        result.flags.push({ type:'LOW_QUALITY_REVIEWS', severity:'LOW',
          description:'Majority of reviews are very short and lack detail' });
        result.score-=10;
      }
      var verified=reviews.filter(function(r){ return r.verified; }).length;
      if (reviews.length>5 && verified/reviews.length<0.3) {
        result.flags.push({ type:'LOW_VERIFIED_RATIO', severity:'MODERATE',
          description:'Less than 30% of visible reviews are verified purchases' });
        result.score-=15;
      }
      result.score=Math.max(0,result.score);
      return result;
    },

    buildSentimentPayload: function(reviews) {
      return reviews.filter(function(r){ return r.text; }).map(function(r){ return { text:r.text.substring(0,200), rating:r.rating }; }).slice(0,8);
    },

    computeAnomalyScore: function(scraped) {
      var allFlags=[], scores=[];
      if (scraped.starBreakdown && Object.keys(scraped.starBreakdown).length>0) {
        var d=this.analyzeRatingDistribution(scraped.starBreakdown);
        scores.push(d.score); allFlags=allFlags.concat(d.flags);
      }
      if (scraped.visibleReviews && scraped.visibleReviews.length>0) {
        var t=this.analyzeReviewDates(scraped.visibleReviews);
        scores.push(t.score); if (t.burstDetected) allFlags=allFlags.concat(t.flags);
        var tx=this.analyzeReviewText(scraped.visibleReviews);
        scores.push(tx.score); allFlags=allFlags.concat(tx.flags);
      }
      var avg=scores.length>0?scores.reduce(function(a,b){return a+b;},0)/scores.length:70;
      var hf=allFlags.filter(function(f){ return f.severity==='HIGH'; });
      var mf=allFlags.filter(function(f){ return f.severity==='MODERATE'; });
      return {
        authenticityScore:Math.round(avg), totalFlags:allFlags.length,
        highSeverityFlags:hf.length, flags:allFlags,
        hasSuspiciousPatterns:allFlags.length>0,
        verdict:hf.length>=2?'HIGHLY_SUSPICIOUS':hf.length===1||mf.length>=2?'SUSPICIOUS':allFlags.length>0?'MINOR_CONCERNS':'CLEAN'
      };
    }
  };

  // ─── TRUST ENGINE ────────────────────────────────────────────────────────────
  var TrustEngine = {
    WEIGHTS:{ reviewAuthenticity:0.30, delivery:0.20, rating:0.15, returnRefund:0.15, responsiveness:0.10, longevity:0.10 },

    calculateTrustScore: function(sellerData, anomalyData) {
      var rating=parseFloat(sellerData.productRating||sellerData.rating||3.5);
      var totalReviews=parseInt(sellerData.totalReviews||0);
      var deliveryScore=parseFloat(sellerData.deliveryScore||70);
      var returnRate=parseFloat(sellerData.returnRate||15);
      var refundRate=parseFloat(sellerData.refundRate||10);
      var responseTime=parseFloat(sellerData.responseTime||24);
      var yearsActive=parseFloat(sellerData.yearsActive||1);

      var reviewAuthScore=anomalyData?anomalyData.authenticityScore:70;
      if (sellerData.verifiedRatio&&sellerData.verifiedRatio>0.8) reviewAuthScore=Math.min(100,reviewAuthScore+5);
      if (sellerData.fulfilledByAmazon) reviewAuthScore=Math.min(100,reviewAuthScore+5);
      if (totalReviews<10) reviewAuthScore=Math.min(reviewAuthScore,60);

      var deliveryCalc=deliveryScore;
      if (sellerData.fulfilledByAmazon) deliveryCalc=Math.max(deliveryCalc,85);
      if (sellerData.isAssured) deliveryCalc=Math.max(deliveryCalc,82);

      var bayesRating=((100*3.8)+(rating*totalReviews))/(100+totalReviews);
      var ratingScore=((bayesRating-1)/4)*100;
      if (sellerData.isAmazonChoice) ratingScore=Math.min(100,ratingScore+3);
      if (sellerData.isBestSeller) ratingScore=Math.min(100,ratingScore+2);

      var returnRefundScore=Math.max(0,Math.min(100,100-(returnRate*2.5)-(refundRate*1.5)));
      if (sellerData.frequentlyReturned) returnRefundScore=Math.max(0,returnRefundScore-25);

      var responseScore=responseTime<=1?100:responseTime<=3?90:responseTime<=6?80:responseTime<=12?70:responseTime<=24?55:responseTime<=48?35:10;
      var longevityScore=Math.min(100,Math.log(yearsActive+1)/Math.log(11)*100);

      var finalScore=Math.round(
        reviewAuthScore*this.WEIGHTS.reviewAuthenticity+deliveryCalc*this.WEIGHTS.delivery+
        ratingScore*this.WEIGHTS.rating+returnRefundScore*this.WEIGHTS.returnRefund+
        responseScore*this.WEIGHTS.responsiveness+longevityScore*this.WEIGHTS.longevity
      );
      finalScore=Math.max(0,Math.min(100,finalScore));

      var riskLevel,riskColor,riskBg;
      if (finalScore>=75){riskLevel='LOW';riskColor='#22c55e';riskBg='rgba(34,197,94,0.12)';}
      else if (finalScore>=45){riskLevel='MODERATE';riskColor='#f59e0b';riskBg='rgba(245,158,11,0.12)';}
      else{riskLevel='HIGH';riskColor='#ef4444';riskBg='rgba(239,68,68,0.12)';}

      var grade=finalScore>=90?'A+':finalScore>=80?'A':finalScore>=70?'B+':finalScore>=60?'B':finalScore>=45?'C':'D';

      var storedHistory=sellerData.history||[];
      var trend,trendIcon,trendColor;
      if (storedHistory.length>=2) {
        var diff=finalScore-storedHistory[storedHistory.length-2].score;
        if (diff>=3){trend='RISING';trendIcon='↑';trendColor='#22c55e';}
        else if (diff<=-3){trend='FALLING';trendIcon='↓';trendColor='#ef4444';}
        else{trend='STABLE';trendIcon='→';trendColor='#94a3b8';}
      } else { trend='STABLE';trendIcon='→';trendColor='#94a3b8'; }

      var months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      var now=new Date(), trendData=[];
      for (var i=5;i>=0;i--) {
        var d=new Date(now.getFullYear(),now.getMonth()-i,1);
        var mk=months[d.getMonth()]+' '+d.getFullYear().toString().slice(2);
        var he=storedHistory.find(function(h){ return h.month===mk; });
        trendData.push({ month:months[d.getMonth()], score:he?he.score:finalScore });
      }

      var stabilityIndex=100;
      if (storedHistory.length>=3) {
        var sl=storedHistory.map(function(h){ return h.score; });
        var mean=sl.reduce(function(a,b){return a+b;},0)/sl.length;
        var variance=sl.reduce(function(a,b){return a+Math.pow(b-mean,2);},0)/sl.length;
        stabilityIndex=Math.max(0,Math.round(100-Math.sqrt(variance)*2));
      }

      var rl=responseTime<=1?'< 1 hr':responseTime<=3?'< 3 hrs':responseTime<=6?'< 6 hrs':responseTime<=12?'< 12 hrs':responseTime<=24?'< 24 hrs':Math.round(responseTime/24)+' days+';
      var reviewsLabel=totalReviews>=1000000?(totalReviews/1000000).toFixed(1)+'M reviews':totalReviews>=1000?(totalReviews/1000).toFixed(1)+'K reviews':totalReviews+' reviews';

      return {
        finalScore:finalScore,
        breakdown:{
          reviewAuthenticity:{score:Math.round(reviewAuthScore),weight:30,label:'Review Authenticity'},
          delivery:{score:Math.round(deliveryCalc),weight:20,label:'Delivery Performance'},
          rating:{score:Math.round(ratingScore),weight:15,label:'Overall Rating'},
          returnRefund:{score:Math.round(returnRefundScore),weight:15,label:'Return & Refund Rate'},
          responsiveness:{score:Math.round(responseScore),weight:10,label:'Seller Responsiveness'},
          longevity:{score:Math.round(longevityScore),weight:10,label:'Account Longevity'}
        },
        riskLevel:riskLevel,riskColor:riskColor,riskBg:riskBg,grade:grade,
        trend:trend,trendIcon:trendIcon,trendColor:trendColor,trendData:trendData,stabilityIndex:stabilityIndex,
        anomalyReport:anomalyData||{totalFlags:0,flags:[],hasSuspiciousPatterns:false,verdict:'CLEAN'},
        aiVerdict:this.generateVerdict(finalScore,riskLevel,anomalyData,sellerData),
        metrics:{
          responseTimeLabel:rl, reviewsLabel:reviewsLabel,
          yearsLabel:yearsActive+' year'+(yearsActive!==1?'s':'')+' active',
          returnRateLabel:returnRate+'% return rate', refundRateLabel:refundRate+'% refund rate',
          deliveryLabel:Math.round(deliveryCalc)+'% delivery score', ratingLabel:rating.toFixed(1)+' / 5.0'
        },
        bayesianRating:parseFloat(bayesRating.toFixed(2)),
        dataQuality:this.assessDataQuality(sellerData)
      };
    },

    generateVerdict: function(score, riskLevel, anomalyData, sellerData) {
      var parts=[];
      if (score>=85) parts.push('Highly reliable seller');
      else if (score>=70) parts.push('Generally trustworthy seller');
      else if (score>=50) parts.push('Moderate risk seller');
      else parts.push('High-risk seller');
      if (anomalyData) {
        if (anomalyData.verdict==='HIGHLY_SUSPICIOUS') parts.push('with strong fake review indicators');
        else if (anomalyData.verdict==='SUSPICIOUS') parts.push('with suspicious review patterns');
        else if (anomalyData.verdict==='CLEAN'&&score>=75) parts.push('with authentic review profile');
      }
      if (sellerData.fulfilledByAmazon) parts.push('— shipped by Amazon');
      if (sellerData.isAmazonChoice) parts.push("— Amazon's Choice");
      if (sellerData.frequentlyReturned) parts.push('— frequently returned item');
      return parts.join(' ');
    },

    assessDataQuality: function(sellerData) {
      var fields=['productRating','totalReviews','starBreakdown','sellerName','visibleReviews'];
      var present=fields.filter(function(f){ var v=sellerData[f]; return v!==null&&v!==undefined&&(typeof v!=='object'||Object.keys(v).length>0); });
      return { score:Math.round((present.length/fields.length)*100), label:present.length>=4?'HIGH':present.length>=2?'MEDIUM':'LOW' };
    },

    compareSellers: function(r1, r2, n1, n2) {
      var scoreDiff=Math.abs(r1.finalScore-r2.finalScore);
      var winner=r1.finalScore>r2.finalScore?1:r1.finalScore<r2.finalScore?2:'tie';
      var adv1=[],adv2=[];
      Object.keys(r1.breakdown).forEach(function(cat){
        var s1=r1.breakdown[cat].score,s2=r2.breakdown[cat].score,label=r1.breakdown[cat].label;
        if (s1>s2+5) adv1.push(label); else if (s2>s1+5) adv2.push(label);
      });
      var wn=winner===1?n1:n2, wa=winner===1?adv1:adv2;
      var rec=winner==='tie'?'Both sellers are equivalent.'
        :wn+' is the safer choice — '+scoreDiff+' points higher'+(wa.length>0?', with better '+wa.slice(0,2).join(' and '):'');
      return { winner:winner,scoreDiff:scoreDiff,recommendation:rec,
        categoryScores:Object.keys(r1.breakdown).map(function(cat){ return { label:r1.breakdown[cat].label,score1:r1.breakdown[cat].score,score2:r2.breakdown[cat].score }; }) };
    },

    getRiskEmoji: function(level){ return {LOW:'🟢',MODERATE:'🟡',HIGH:'🔴'}[level]||'⚪'; }
  };

  // ─── HELPERS ─────────────────────────────────────────────────────────────────
  function slugify(str){ return str.toLowerCase().replace(/[^a-z0-9]+/g,'_').substring(0,32); }

  // ─── STATE ────────────────────────────────────────────────────────────────────
  var currentSellerData=null,currentScoreResult=null,currentSellerId=null,currentPriceAnalysis=null;

  // ─── MESSAGE LISTENER ─────────────────────────────────────────────────────────
  chrome.runtime.onMessage.addListener(function(msg,sender,sendResponse){
    if (msg.action==='GET_SELLER_DATA'){
      sendResponse({sellerId:currentSellerId,sellerData:currentSellerData,scoreResult:currentScoreResult,priceAnalysis:currentPriceAnalysis});
      return true;
    }
    if (msg.action==='COMPARE_WITH_SAVED'){
      if (currentScoreResult&&msg.savedSeller) injectComparisonPanel(msg.savedSeller);
      return true;
    }
  });

  // ─── SITE DETECTION + INIT ───────────────────────────────────────────────────
  var hostname=window.location.hostname.replace('www.','');
  var siteInfo=detectSite(hostname);

  var delay=(siteInfo&&['flipkart','myntra','meesho','ajio'].includes(siteInfo.config.type))?1500:300;

  setTimeout(function(){
    chrome.storage.local.get(['tl_enabled_sites','tl_user_sites'],function(storage){
      var enabledSites=storage.tl_enabled_sites||{};
      var userSites=storage.tl_user_sites||{};
      if (!siteInfo){
        for (var domain in userSites){
          if (hostname.endsWith(domain)){ siteInfo={domain:domain,config:userSites[domain]}; break; }
        }
      }
      if (!siteInfo) return;
      if (enabledSites[siteInfo.domain]===false) return;
      if (!isProductPage(window.location.href,siteInfo.config.type)) return;
      if (document.getElementById('tl-badge')) return;
      init(siteInfo);
    });
  }, delay);

  // ─── INIT ────────────────────────────────────────────────────────────────────
  function init(siteInfo){
    var rawData=DOMScraper.scrape(siteInfo.config.type);
    var sellerId=siteInfo.config.type+'_'+(rawData.sellerId||slugify(rawData.sellerName||'unknown'));
    var anomalyData=AnomalyDetector.computeAnomalyScore(rawData);
    var productId=rawData.asin||sellerId+'_'+slugify(rawData.productName||'product');
    var currency=PriceTracker.detectCurrency(rawData.priceRaw);

    function continueInit(priceHistory){
      rawData.priceHistory=priceHistory;
      chrome.storage.local.get('tl_history_'+sellerId,function(hist){
        var history=hist['tl_history_'+sellerId]||[];
        rawData.history=history;
        var scoreResult=TrustEngine.calculateTrustScore(rawData,anomalyData);

        // Save monthly score history
        var now=new Date();
        var months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        var monthKey=months[now.getMonth()]+' '+now.getFullYear().toString().slice(2);
        var idx=history.findIndex(function(h){ return h.month===monthKey; });
        if (idx>=0) history[idx].score=scoreResult.finalScore;
        else history.push({month:monthKey,score:scoreResult.finalScore,timestamp:Date.now()});
        if (history.length>12) history=history.slice(-12);
        var hs={}; hs['tl_history_'+sellerId]=history;
        chrome.storage.local.set(hs);

        var localReturnAnalysis=ReturnAnalyzer.analyzeLocally(rawData.customersSayText,rawData.visibleReviews);

        if (siteInfo.config.type==='amazon'&&rawData.asin){
          chrome.runtime.sendMessage({action:'FETCH_OFFER_LISTING',asin:rawData.asin,marketplace:hostname},function(response){
            var offerData=(response&&response.offerData)||{sellers:[],marketAvg:null};
            var priceAnalysis=PriceTracker.analyzePriceManipulation(rawData.priceHistory,rawData.currentPrice,rawData.originalPrice,offerData);
            injectBadge(sellerId,rawData,scoreResult,anomalyData,siteInfo,offerData.sellers||[],priceAnalysis,localReturnAnalysis);
            requestAIAnalysis(rawData,sellerId,priceAnalysis);
          });
        } else {
          var priceAnalysis=PriceTracker.analyzePriceManipulation(rawData.priceHistory,rawData.currentPrice,rawData.originalPrice,null);
          injectBadge(sellerId,rawData,scoreResult,anomalyData,siteInfo,[],priceAnalysis,localReturnAnalysis);
          requestAIAnalysis(rawData,sellerId,priceAnalysis);
        }
      });
    }

    if (rawData.currentPrice){
      PriceTracker.recordPrice(siteInfo.config.type,productId,rawData.currentPrice,currency,continueInit);
    } else {
      PriceTracker.loadHistory(siteInfo.config.type,productId,continueInit);
    }
  }

  // ─── AI ANALYSIS REQUESTS ────────────────────────────────────────────────────
  function requestAIAnalysis(rawData,sellerId,priceAnalysis){
    if (rawData.visibleReviews&&rawData.visibleReviews.length>=3){
      chrome.runtime.sendMessage({action:'ANALYZE_SENTIMENT',reviews:AnomalyDetector.buildSentimentPayload(rawData.visibleReviews),sellerId:sellerId},function(r){
        if (!chrome.runtime.lastError&&r) updateBadgeSentiment(r);
      });
    }
    var localResult=ReturnAnalyzer.analyzeLocally(rawData.customersSayText,rawData.visibleReviews);
    if (rawData.frequentlyReturned||localResult.detectedCategories.length>0){
      chrome.runtime.sendMessage({
        action:'ANALYZE_RETURN_REASONS',
        prompt:ReturnAnalyzer.buildReturnAnalysisPrompt(rawData.customersSayText,rawData.visibleReviews,rawData.frequentlyReturnedText),
        sellerId:sellerId
      },function(r){
        if (!chrome.runtime.lastError&&r&&r.success) updateBadgeReturnAnalysis(ReturnAnalyzer.mergeResults(localResult,r));
      });
    }
    if (rawData.sellerName&&rawData.sellerName.length>3){
      chrome.runtime.sendMessage({action:'CROSS_PLATFORM_LOOKUP',sellerName:rawData.sellerName,currentMarketplace:rawData.marketplace},function(r){
        if (!chrome.runtime.lastError&&r&&r.results) updateBadgeCrossPlatform(r.results);
      });
    }
  }

  // ─── BADGE INJECTION ─────────────────────────────────────────────────────────
  function injectBadge(sellerId,rawData,scoreResult,anomalyData,siteInfo,otherSellers,priceAnalysis,returnAnalysis){
    currentSellerData=rawData; currentScoreResult=scoreResult; currentSellerId=sellerId; currentPriceAnalysis=priceAnalysis;

    if (!document.getElementById('tl-styles')){
      var style=document.createElement('style');
      style.id='tl-styles';
      style.textContent='@keyframes tlSlideIn{from{transform:translateX(120%);opacity:0}to{transform:translateX(0);opacity:1}}'+
        '#tl-badge *{box-sizing:border-box;font-family:-apple-system,system-ui,sans-serif}'+
        '#tl-badge::-webkit-scrollbar{width:4px}#tl-badge::-webkit-scrollbar-track{background:#1e293b}'+
        '#tl-badge::-webkit-scrollbar-thumb{background:#334155;border-radius:2px}'+
        '.tl-bar-fill{transition:width 0.6s ease}.tl-metric-tile{background:#1e293b;border-radius:8px;padding:8px;text-align:center}'+
        '.tl-btn{cursor:pointer;border:none;border-radius:8px;font-size:12px;font-weight:600;padding:8px 12px;transition:all 0.2s}'+
        '.tl-btn:hover{opacity:0.85;transform:translateY(-1px)}';
      document.head.appendChild(style);
    }

    var rc=scoreResult.riskColor;
    var sellerName=rawData.sellerName||'This Seller';

    // Score breakdown rows
    var breakdownRows='';
    Object.keys(scoreResult.breakdown).forEach(function(key){
      var cat=scoreResult.breakdown[key];
      breakdownRows+='<div style="margin-bottom:8px;"><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span style="font-size:11px;color:#94a3b8;">'+cat.label+'</span><span style="font-size:11px;color:#e2e8f0;font-weight:600;">'+cat.score+'/100 <span style="color:#6366f1;">('+cat.weight+'%)</span></span></div><div style="background:#0f172a;border-radius:4px;height:6px;overflow:hidden;"><div class="tl-bar-fill" style="height:100%;width:'+cat.score+'%;background:'+rc+';border-radius:4px;"></div></div></div>';
    });

    // Fake review alert
    var fakeAlertHtml='';
    if (anomalyData.hasSuspiciousPatterns){
      var pillsHtml=anomalyData.flags.slice(0,3).map(function(f){
        var c=f.severity==='HIGH'?'#ef4444':'#f59e0b';
        return '<span style="display:inline-block;padding:2px 8px;border-radius:20px;font-size:10px;font-weight:600;margin:2px;background:'+c+'22;color:'+c+';border:1px solid '+c+'44;">'+f.type.replace(/_/g,' ')+'</span>';
      }).join('');
      fakeAlertHtml='<div style="background:#78350f22;border:1px solid #f59e0b44;border-radius:8px;padding:10px;margin-bottom:8px;"><div style="font-size:12px;font-weight:700;color:#f59e0b;margin-bottom:6px;">⚠️ '+anomalyData.totalFlags+' Suspicious Pattern'+(anomalyData.totalFlags!==1?'s':'')+'</div>'+pillsHtml+'<div style="font-size:10px;color:#94a3b8;margin-top:5px;">'+(anomalyData.flags[0]?anomalyData.flags[0].description:'')+'</div></div>';
    }

    // Price section
    var priceHtml='';
    if (rawData.currentPrice){
      var priceColor=priceAnalysis.priceStatus==='MANIPULATED'?'#ef4444':priceAnalysis.priceStatus==='SUSPICIOUS'?'#f59e0b':'#22c55e';
      var priceStatusLabel=priceAnalysis.priceStatus==='MANIPULATED'?'⚠️ Price Manipulated':priceAnalysis.priceStatus==='SUSPICIOUS'?'⚠️ Suspicious Price':priceAnalysis.priceStatus==='NEW'?'📊 Tracking started today':'✓ Price looks normal';
      var sparkSVG=priceAnalysis.sparklineData&&priceAnalysis.sparklineData.length>=2
        ?PriceTracker.renderSparklineSVG(priceAnalysis.sparklineData,priceColor,260,50):'';
      var priceFlagsHtml='';
      if (priceAnalysis.flags&&priceAnalysis.flags.length>0){
        priceFlagsHtml=priceAnalysis.flags.map(function(f){
          var c=f.severity==='HIGH'?'#ef4444':'#f59e0b';
          return '<div style="background:'+c+'15;border:1px solid '+c+'33;border-radius:6px;padding:8px;margin-top:6px;"><div style="font-size:11px;font-weight:700;color:'+c+';margin-bottom:2px;">'+f.type.replace(/_/g,' ')+'</div><div style="font-size:10px;color:#94a3b8;">'+f.description+'</div></div>';
        }).join('');
      }
      priceHtml='<div style="border-top:1px solid #1e293b;padding:0 14px;"><button id="tl-price-toggle" style="width:100%;background:none;border:none;color:#6366f1;cursor:pointer;padding:10px 0;font-size:12px;font-weight:600;text-align:left;display:flex;justify-content:space-between;align-items:center;"><span>💰 Price History & Manipulation</span><span id="tl-price-arrow">▼</span></button><div id="tl-price-panel" style="display:none;padding-bottom:12px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span style="font-size:20px;font-weight:900;color:#f1f5f9;">'+(rawData.priceRaw||rawData.currentPrice)+'</span><span style="font-size:11px;color:'+priceColor+';font-weight:700;">'+priceStatusLabel+'</span></div>'+(rawData.originalPrice?'<div style="font-size:11px;color:#64748b;">MRP: <span style="text-decoration:line-through;">'+(rawData.originalPriceRaw||rawData.originalPrice)+'</span> ('+Math.round(((rawData.originalPrice-rawData.currentPrice)/rawData.originalPrice)*100)+'% off)</div>':'')+(priceAnalysis.marketAvg?'<div style="font-size:11px;color:#64748b;margin-top:2px;">Market avg: '+(rawData.priceRaw?rawData.priceRaw.charAt(0):'')+priceAnalysis.marketAvg.toFixed(0)+'</div>':'')+(sparkSVG?'<div style="background:#0f172a;border-radius:8px;padding:8px;margin-top:6px;"><div style="font-size:9px;color:#64748b;margin-bottom:4px;">PRICE HISTORY ('+priceAnalysis.sparklineData.length+' days tracked)</div>'+sparkSVG+'</div>':'')+priceFlagsHtml+(priceAnalysis.allTimeHigh&&priceAnalysis.allTimeLow?'<div style="display:flex;gap:8px;margin-top:8px;"><div style="flex:1;background:#1e293b;border-radius:6px;padding:6px;text-align:center;"><div style="font-size:9px;color:#64748b;">ALL TIME HIGH</div><div style="font-size:12px;font-weight:700;color:#ef4444;">'+(rawData.priceRaw?rawData.priceRaw.charAt(0):'')+priceAnalysis.allTimeHigh+'</div></div><div style="flex:1;background:#1e293b;border-radius:6px;padding:6px;text-align:center;"><div style="font-size:9px;color:#64748b;">ALL TIME LOW</div><div style="font-size:12px;font-weight:700;color:#22c55e;">'+(rawData.priceRaw?rawData.priceRaw.charAt(0):'')+priceAnalysis.allTimeLow+'</div></div></div>':'')+'</div></div>';
    }

    // Return analysis section
    var returnHtml='';
    var showReturn=rawData.frequentlyReturned||(returnAnalysis&&returnAnalysis.detectedCategories&&returnAnalysis.detectedCategories.length>0)||rawData.customersSayText;
    if (showReturn){
      var retCatsHtml=returnAnalysis&&returnAnalysis.detectedCategories?returnAnalysis.detectedCategories.map(function(cat){ return '<span style="display:inline-block;padding:2px 8px;border-radius:20px;font-size:10px;font-weight:600;margin:2px;background:#f59e0b15;color:#f59e0b;border:1px solid #f59e0b33;">'+cat.icon+' '+cat.label+'</span>'; }).join(''):'';
      returnHtml='<div style="border-top:1px solid #1e293b;padding:0 14px;"><button id="tl-return-toggle" style="width:100%;background:none;border:none;color:#6366f1;cursor:pointer;padding:10px 0;font-size:12px;font-weight:600;text-align:left;display:flex;justify-content:space-between;align-items:center;"><span>🔄 Return Analysis</span><span id="tl-return-arrow">▼</span></button><div id="tl-return-panel" style="display:none;padding-bottom:12px;">'+(rawData.frequentlyReturned?'<div style="background:#ef444415;border:1px solid #ef444440;border-radius:8px;padding:10px;margin-bottom:8px;"><div style="font-size:12px;font-weight:700;color:#ef4444;margin-bottom:4px;">🚨 Frequently Returned Item</div><div style="font-size:11px;color:#94a3b8;">'+(rawData.frequentlyReturnedText||'Amazon flagged this as frequently returned')+'</div></div>':'')+(retCatsHtml?'<div style="margin-bottom:8px;"><div style="font-size:10px;color:#64748b;margin-bottom:4px;">COMMON RETURN REASONS:</div>'+retCatsHtml+'</div>':'')+(rawData.customersSayText?'<div style="background:#1e293b;border-radius:8px;padding:10px;"><div style="font-size:10px;color:#6366f1;font-weight:700;margin-bottom:4px;">🤖 CUSTOMERS SAY</div><div style="font-size:11px;color:#cbd5e1;line-height:1.5;">'+rawData.customersSayText.substring(0,250)+(rawData.customersSayText.length>250?'...':'')+'</div></div>':'')+'<div id="tl-return-ai" style="margin-top:8px;"></div></div></div>';
    }

    // Cross-platform slot
    var crossHtml='<div id="tl-cross-platform" style="display:none;border-top:1px solid #1e293b;padding:0 14px 12px;"></div>';

    // Multi-seller section
    var multiHtml='';
    if (otherSellers.length>0){
      multiHtml='<div style="border-top:1px solid #1e293b;padding:10px 14px;"><div style="font-size:10px;color:#6366f1;font-weight:700;letter-spacing:0.5px;margin-bottom:8px;">OTHER SELLERS ON THIS PRODUCT</div>'+otherSellers.slice(0,3).map(function(s){ var isCheap=s.numericPrice&&rawData.currentPrice&&s.numericPrice<rawData.currentPrice*0.7; return '<div style="background:#1e293b;border-radius:8px;padding:8px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;'+(isCheap?'border:1px solid #f59e0b44':'')+'"><div><div style="font-size:11px;font-weight:600;color:#e2e8f0;">'+s.name+'</div><div style="font-size:10px;color:#94a3b8;">'+(s.fba?'📦 FBA':'🏪 Merchant')+'</div></div><div style="font-size:11px;font-weight:700;color:'+(isCheap?'#f59e0b':'#e2e8f0')+'">'+(s.price||'N/A')+(isCheap?' ⚠️':'')+'</div></div>'; }).join('')+'</div>';
    }

    var dqHtml=scoreResult.dataQuality.score<60?'<div style="font-size:10px;color:#64748b;text-align:center;padding:4px 0;">⚠️ Limited data — score approximate ('+scoreResult.dataQuality.score+'% fields found)</div>':'';

    var badge=document.createElement('div');
    badge.id='tl-badge';
    badge.style.cssText='position:fixed;bottom:20px;right:20px;width:300px;max-height:92vh;background:#0f172a;color:#e2e8f0;border-radius:16px;z-index:2147483647;box-shadow:0 8px 32px rgba(0,0,0,0.5),0 0 0 1px #334155;border-top:4px solid '+rc+';overflow-y:auto;animation:tlSlideIn 0.4s cubic-bezier(0.34,1.56,0.64,1);font-size:13px;line-height:1.4;';

    badge.innerHTML=
      // HEADER
      '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #1e293b;position:sticky;top:0;background:#0f172a;z-index:1;">'+
        '<div style="display:flex;align-items:center;gap:8px;">'+
          '<svg width="22" height="22" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tlbg2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:#6366f1"/><stop offset="100%" style="stop-color:#8b5cf6"/></linearGradient></defs><circle cx="64" cy="64" r="64" fill="url(#tlbg2)"/><circle cx="58" cy="54" r="22" fill="none" stroke="white" stroke-width="7" opacity="0.95"/><line x1="74" y1="70" x2="92" y2="88" stroke="white" stroke-width="7" stroke-linecap="round" opacity="0.95"/><path d="M48 54 L55 61 L68 48" stroke="white" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'+
          '<span style="font-size:14px;font-weight:800;color:#f1f5f9;letter-spacing:-0.3px;">TrustLens</span>'+
        '</div>'+
        '<div style="display:flex;gap:8px;align-items:center;">'+
          '<span style="font-size:10px;color:#64748b;">'+siteInfo.config.icon+' '+siteInfo.config.name+'</span>'+
          '<button id="tl-minimize" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:16px;line-height:1;padding:0 2px;">−</button>'+
        '</div>'+
      '</div>'+
      // CONTENT
      '<div id="tl-content">'+
        '<div style="padding:14px;">'+
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">'+
            '<div><div style="font-size:10px;color:#6366f1;font-weight:700;letter-spacing:0.5px;margin-bottom:4px;">CURRENT SELLER</div><div style="font-size:14px;font-weight:700;color:#f1f5f9;">'+sellerName+'</div><div style="font-size:11px;color:#94a3b8;margin-top:2px;">'+scoreResult.metrics.reviewsLabel+'</div></div>'+
            '<span style="font-size:11px;background:'+rc+'22;color:'+rc+';border:1px solid '+rc+'44;border-radius:6px;padding:2px 8px;font-weight:700;">Grade: '+scoreResult.grade+'</span>'+
          '</div>'+
          '<div style="text-align:center;padding:10px 0;">'+
            '<div style="font-size:64px;font-weight:900;color:'+rc+';line-height:1;">'+scoreResult.finalScore+'</div>'+
            '<div style="font-size:10px;color:#64748b;margin-top:2px;">out of 100</div>'+
            '<div style="display:flex;justify-content:center;gap:10px;margin-top:8px;">'+
              '<span style="background:'+scoreResult.riskBg+';color:'+rc+';border:1px solid '+rc+'44;border-radius:20px;padding:4px 12px;font-size:12px;font-weight:700;">'+TrustEngine.getRiskEmoji(scoreResult.riskLevel)+' '+scoreResult.riskLevel+' RISK</span>'+
              '<span style="background:#1e293b;color:'+scoreResult.trendColor+';border-radius:20px;padding:4px 12px;font-size:12px;font-weight:700;">'+scoreResult.trendIcon+' '+scoreResult.trend+'</span>'+
            '</div>'+
          '</div>'+
          '<div style="background:#1e293b;border-radius:10px;padding:10px;margin-bottom:10px;">'+
            '<div style="font-size:10px;color:#6366f1;font-weight:700;margin-bottom:4px;">🔍 TRUSTLENS VERDICT</div>'+
            '<div style="font-size:12px;color:#cbd5e1;font-style:italic;" id="tl-verdict">"'+scoreResult.aiVerdict+'"</div>'+
            '<div style="font-size:10px;color:#475569;margin-top:4px;" id="tl-sentiment-status"></div>'+
          '</div>'+
          dqHtml+fakeAlertHtml+
          '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:4px;">'+
            '<div class="tl-metric-tile"><div style="font-size:10px;color:#94a3b8;margin-bottom:2px;">📦 Delivery</div><div style="font-size:13px;font-weight:700;color:#e2e8f0;">'+scoreResult.breakdown.delivery.score+'%</div></div>'+
            '<div class="tl-metric-tile"><div style="font-size:10px;color:#94a3b8;margin-bottom:2px;">🔄 Returns</div><div style="font-size:13px;font-weight:700;color:#e2e8f0;">'+scoreResult.metrics.returnRateLabel.split('%')[0]+'%</div></div>'+
            '<div class="tl-metric-tile"><div style="font-size:10px;color:#94a3b8;margin-bottom:2px;">⭐ Rating</div><div style="font-size:13px;font-weight:700;color:#e2e8f0;">'+scoreResult.metrics.ratingLabel+'</div></div>'+
            '<div class="tl-metric-tile"><div style="font-size:10px;color:#94a3b8;margin-bottom:2px;">⚡ Response</div><div style="font-size:13px;font-weight:700;color:#e2e8f0;">'+scoreResult.metrics.responseTimeLabel+'</div></div>'+
            '<div class="tl-metric-tile"><div style="font-size:10px;color:#94a3b8;margin-bottom:2px;">📅 Active</div><div style="font-size:13px;font-weight:700;color:#e2e8f0;">'+scoreResult.metrics.yearsLabel.split(' ')[0]+'yr</div></div>'+
            '<div class="tl-metric-tile"><div style="font-size:10px;color:#94a3b8;margin-bottom:2px;">🛡️ Stability</div><div style="font-size:13px;font-weight:700;color:#e2e8f0;">'+scoreResult.stabilityIndex+'</div></div>'+
          '</div>'+
        '</div>'+
        priceHtml+returnHtml+crossHtml+
        '<div style="border-top:1px solid #1e293b;padding:0 14px;">'+
          '<button id="tl-breakdown-toggle" style="width:100%;background:none;border:none;color:#6366f1;cursor:pointer;padding:10px 0;font-size:12px;font-weight:600;text-align:left;display:flex;justify-content:space-between;align-items:center;"><span>📊 Score Breakdown</span><span id="tl-breakdown-arrow">▼</span></button>'+
          '<div id="tl-breakdown" style="display:none;padding-bottom:12px;">'+breakdownRows+'</div>'+
        '</div>'+
        multiHtml+
        '<div id="tl-comparison-panel"></div>'+
        '<div style="padding:12px 14px;border-top:1px solid #1e293b;display:flex;gap:8px;">'+
          '<button id="tl-save-btn" class="tl-btn" style="flex:1;background:#6366f1;color:white;">⭐ Save & Compare</button>'+
          '<button id="tl-dashboard-btn" class="tl-btn" style="flex:1;background:#1e293b;color:#e2e8f0;border:1px solid #334155;">📊 Dashboard</button>'+
        '</div>'+
      '</div>';

    document.body.appendChild(badge);

    // ── EVENT HANDLERS ─────────────────────────────────────────────────────────
    var minimized=false;
    document.getElementById('tl-minimize').addEventListener('click',function(){
      var content=document.getElementById('tl-content');
      minimized=!minimized; content.style.display=minimized?'none':''; badge.style.width=minimized?'auto':'300px'; this.textContent=minimized?'+':'−';
    });

    ['breakdown','price','return'].forEach(function(section){
      var toggle=document.getElementById('tl-'+section+'-toggle');
      if (!toggle) return;
      toggle.addEventListener('click',function(){
        var panel=document.getElementById('tl-'+section+'-panel');
        var arrow=document.getElementById('tl-'+section+'-arrow');
        if (!panel) return;
        var open=panel.style.display!=='none';
        panel.style.display=open?'none':'block';
        if (arrow) arrow.textContent=open?'▼':'▲';
      });
    });

    document.getElementById('tl-save-btn').addEventListener('click',function(){
      var btn=this; btn.disabled=true; btn.textContent='Saving...';
      chrome.runtime.sendMessage({
        action:'SAVE_SELLER',
        sellerData:{
          sellerId:sellerId, name:sellerName, scoreResult:scoreResult, anomalyData:anomalyData,
          priceAnalysis:priceAnalysis, savedAt:Date.now(), marketplace:siteInfo.config.type,
          marketplaceIcon:siteInfo.config.icon, url:window.location.href,
          productName:rawData.productName, currentPrice:rawData.currentPrice, priceRaw:rawData.priceRaw
        }
      },function(response){
        if (!response){ btn.disabled=false; btn.textContent='⭐ Save & Compare'; return; }
        if (response.success){ btn.textContent='✅ Saved!'; btn.style.background='#22c55e'; setTimeout(function(){ btn.disabled=true; btn.textContent='✅ Already Saved'; },2000); }
        else if (response.error==='NOT_LOGGED_IN'){ btn.disabled=false; btn.textContent='🔒 Login to Save'; btn.style.background='#334155'; chrome.runtime.sendMessage({action:'OPEN_LOGIN_POPUP'}); setTimeout(function(){ btn.textContent='⭐ Save & Compare'; btn.style.background='#6366f1'; },3000); }
        else if (response.error==='ALREADY_SAVED'){ btn.textContent='✅ Already Saved'; btn.disabled=true; }
        else if (response.error==='LIMIT_REACHED'){ btn.textContent='❌ Limit: 10 max'; btn.style.background='#ef4444'; btn.disabled=false; setTimeout(function(){ btn.textContent='⭐ Save & Compare'; btn.style.background='#6366f1'; },3000); }
      });
    });

    document.getElementById('tl-dashboard-btn').addEventListener('click',function(){
      chrome.runtime.sendMessage({action:'OPEN_TAB',url:'https://trustlens-dashboard.vercel.app?seller='+sellerId});
    });

    // MutationObserver — re-inject if page removes badge
    var observer=new MutationObserver(function(){
      if (!document.getElementById('tl-badge')){
        observer.disconnect();
        injectBadge(sellerId,rawData,scoreResult,anomalyData,siteInfo,otherSellers,priceAnalysis,returnAnalysis);
      }
    });
    observer.observe(document.body,{childList:true});
  }

  // ─── BADGE UPDATE FUNCTIONS ───────────────────────────────────────────────────
  function updateBadgeSentiment(response){
    var el=document.getElementById('tl-sentiment-status');
    if (el&&response.sentimentVerdict){ el.textContent='🤖 AI: '+response.sentimentVerdict; el.style.display='block'; }
  }

  function updateBadgeReturnAnalysis(merged){
    var aiDiv=document.getElementById('tl-return-ai');
    if (!aiDiv) return;
    var panel=document.getElementById('tl-return-panel');
    if (panel&&panel.style.display==='none'){ panel.style.display='block'; var arrow=document.getElementById('tl-return-arrow'); if (arrow) arrow.textContent='▲'; }
    if (!merged.summary) return;
    var c=merged.riskLevel==='HIGH'?'#ef4444':merged.riskLevel==='MODERATE'?'#f59e0b':'#22c55e';
    aiDiv.innerHTML='<div style="background:'+c+'15;border:1px solid '+c+'30;border-radius:8px;padding:10px;"><div style="font-size:10px;color:'+c+';font-weight:700;margin-bottom:4px;">🤖 AI RETURN ANALYSIS</div><div style="font-size:11px;color:#cbd5e1;">'+merged.summary+'</div>'+(merged.buyerWarning?'<div style="font-size:11px;color:'+c+';margin-top:6px;font-weight:600;">⚠️ '+merged.buyerWarning+'</div>':'')+(merged.isCounterfeitRisk?'<div style="font-size:11px;color:#ef4444;margin-top:4px;font-weight:700;">🚫 Counterfeit risk detected!</div>':'')+'</div>';
  }

  function updateBadgeCrossPlatform(results){
    var cpDiv=document.getElementById('tl-cross-platform');
    if (!cpDiv||!results||results.length===0) return;
    cpDiv.style.display='block';
    var redFlag=results.some(function(r){ return r.sentiment==='NEGATIVE'; });
    cpDiv.innerHTML='<button id="tl-cross-toggle" style="width:100%;background:none;border:none;color:'+(redFlag?'#ef4444':'#6366f1')+';cursor:pointer;padding:10px 0;font-size:12px;font-weight:600;text-align:left;display:flex;justify-content:space-between;align-items:center;"><span>🌐 Cross-Platform Lookup '+(redFlag?'⚠️':'')+'</span><span id="tl-cross-arrow">▼</span></button>'+
      '<div id="tl-cross-panel" style="display:none;padding-bottom:8px;">'+
      results.map(function(r){ var sc=r.sentiment==='NEGATIVE'?'#ef4444':r.sentiment==='POSITIVE'?'#22c55e':'#94a3b8'; return '<div style="background:#1e293b;border-radius:8px;padding:8px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;"><div><div style="font-size:11px;font-weight:600;color:#e2e8f0;">'+r.platform+'</div><div style="font-size:10px;color:#64748b;margin-top:2px;">'+(r.snippet?r.snippet.substring(0,80)+'...':'Found on '+r.platform)+'</div></div><span style="font-size:10px;color:'+sc+';font-weight:700;white-space:nowrap;">'+(r.sentiment==='NEGATIVE'?'⚠️ BAD':r.sentiment==='POSITIVE'?'✓ GOOD':'? MIXED')+'</span></div>'; }).join('')+
      '<div style="font-size:10px;color:#475569;">Via Google search snippets</div></div>';
    document.getElementById('tl-cross-toggle').addEventListener('click',function(){
      var panel=document.getElementById('tl-cross-panel'); var arrow=document.getElementById('tl-cross-arrow');
      var open=panel.style.display!=='none'; panel.style.display=open?'none':'block'; arrow.textContent=open?'▼':'▲';
    });
  }

  // ─── COMPARISON PANEL ─────────────────────────────────────────────────────────
  function injectComparisonPanel(savedSeller){
    var panel=document.getElementById('tl-comparison-panel');
    if (!panel||!currentScoreResult) return;
    var comparison=TrustEngine.compareSellers(currentScoreResult,savedSeller.scoreResult,currentSellerData&&currentSellerData.sellerName?currentSellerData.sellerName:'Current',savedSeller.name);
    var rc1=currentScoreResult.riskColor,rc2=savedSeller.scoreResult.riskColor;
    var wc=comparison.winner===1?rc1:comparison.winner===2?rc2:'#6366f1';
    var wn=comparison.winner===1?(currentSellerData.sellerName||'Current'):comparison.winner===2?savedSeller.name:'Tie';
    panel.innerHTML='<div style="margin:0 14px 12px;background:#1e293b;border-radius:12px;padding:14px;border:1px solid #334155;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><span style="font-size:12px;font-weight:700;color:#e2e8f0;">⚖️ Comparison</span><button onclick="this.closest(\'#tl-comparison-panel\').innerHTML=\'\'" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:16px;">✕</button></div><div style="display:grid;grid-template-columns:1fr auto 1fr;gap:8px;text-align:center;margin-bottom:12px;"><div><div style="font-size:11px;color:#94a3b8;">Current</div><div style="font-size:13px;font-weight:700;color:#e2e8f0;">'+(currentSellerData.sellerName||'This')+'</div><div style="font-size:28px;font-weight:900;color:'+rc1+';">'+currentScoreResult.finalScore+'</div></div><div style="font-size:18px;color:#475569;align-self:center;">vs</div><div><div style="font-size:11px;color:#94a3b8;">Saved</div><div style="font-size:13px;font-weight:700;color:#e2e8f0;">'+savedSeller.name+'</div><div style="font-size:28px;font-weight:900;color:'+rc2+';">'+savedSeller.scoreResult.finalScore+'</div></div></div><div style="background:'+wc+'22;border:1px solid '+wc+'44;border-radius:8px;padding:10px;"><div style="font-size:12px;font-weight:700;color:#f1f5f9;">🏆 '+(comparison.winner==='tie'?"It's a tie!":wn+' is safer')+'</div><div style="font-size:11px;color:#cbd5e1;margin-top:4px;">'+comparison.recommendation+'</div></div></div>';
  }

})(); // END IIFE
