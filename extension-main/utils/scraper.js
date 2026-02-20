// ─── REAL DOM SCRAPER (reference; content.js inlines a self-contained copy) ───
// No import/export — plain var. Extension loads content.js only.

var DOMScraper = {

  scrapeAmazon: function() {
    var data = {};
    var sellerEl = document.querySelector('#sellerProfileTriggerId') ||
                   document.querySelector('.a-profile-name') ||
                   document.querySelector('#merchant-info a') ||
                   document.querySelector('.tabular-buybox-text[tabindex="0"]') ||
                   document.querySelector('#bylineInfo');
    data.sellerName = sellerEl ? sellerEl.textContent.trim() : null;

    var sellerLink = document.querySelector('a[href*="/sp?seller="]') ||
                     document.querySelector('a[href*="seller="]');
    if (sellerLink) {
      var match = sellerLink.href.match(/seller=([A-Z0-9]+)/i);
      data.sellerId = match ? match[1] : null;
    }
    data.sellerProfileUrl = sellerLink ? sellerLink.href : null;

    var ratingEl = document.querySelector('#acrPopover') ||
                   document.querySelector('.a-icon-alt') ||
                   document.querySelector('[data-hook="rating-out-of-text"]');
    if (ratingEl) {
      var ratingText = ratingEl.getAttribute('title') || ratingEl.textContent;
      var ratingMatch = ratingText.match(/(\d+\.?\d*)/);
      data.productRating = ratingMatch ? parseFloat(ratingMatch[1]) : null;
    }

    var reviewCountEl = document.querySelector('#acrCustomerReviewText') ||
                        document.querySelector('[data-hook="total-review-count"]') ||
                        document.querySelector('#askATFLink');
    if (reviewCountEl) {
      var countText = reviewCountEl.textContent.replace(/[^0-9,]/g, '').replace(/,/g, '');
      data.totalReviews = parseInt(countText) || 0;
    }

    data.starBreakdown = {};
    var starRows = document.querySelectorAll('.a-histogram-row, [class*="histogram"] tr');
    for (var si = 0; si < starRows.length; si++) {
      var row = starRows[si];
      var starLabel = row.querySelector('td:first-child, .a-nowrap');
      var pctEl = row.querySelector('.a-text-right, td:last-child');
      if (starLabel && pctEl) {
        var star = starLabel.textContent.trim().match(/(\d)/);
        var pct = pctEl.textContent.trim().match(/(\d+)%/);
        if (star && pct) data.starBreakdown[star[1] + 'star'] = parseInt(pct[1]);
      }
    }

    var fulfillmentEl = document.querySelector('#merchant-info') ||
                        document.querySelector('.tabular-buybox-text');
    var fulfillmentText = fulfillmentEl ? fulfillmentEl.textContent : '';
    data.fulfilledByAmazon = /fulfilled by amazon|ships from.*amazon/i.test(fulfillmentText);
    data.soldByAmazon = /sold by amazon/i.test(fulfillmentText);

    data.isAmazonChoice = !!document.querySelector('.ac-badge-wrapper, [data-cel-widget*="amazons-choice"]');
    data.isBestSeller = !!document.querySelector('#bestsellers-rank, .bestseller-badge');
    data.isClimateNeutral = !!document.querySelector('[data-a-badge-label*="Climate"]');

    var priceEl = document.querySelector('.a-price-whole') ||
                  document.querySelector('#priceblock_ourprice') ||
                  document.querySelector('.a-offscreen');
    data.price = priceEl ? priceEl.textContent.trim() : null;

    var asinMatch = window.location.pathname.match(/\/dp\/([A-Z0-9]{10})/i) ||
                    window.location.pathname.match(/\/product\/([A-Z0-9]{10})/i);
    data.asin = asinMatch ? asinMatch[1] : null;

    var buyboxRows = document.querySelectorAll('.tabular-buybox-text');
    for (var bi = 0; bi < buyboxRows.length; bi++) {
      var row = buyboxRows[bi];
      var label = row.previousElementSibling;
      if (label) {
        var labelText = label.textContent.toLowerCase();
        if (labelText.indexOf('ships from') !== -1) data.shipsFrom = row.textContent.trim();
        if (labelText.indexOf('sold by') !== -1) data.soldBy = row.textContent.trim();
      }
    }

    var qaEl = document.querySelector('#askATFLink, #questionsSummary');
    if (qaEl) {
      var qaMatch = qaEl.textContent.match(/(\d+)/);
      data.answeredQuestions = qaMatch ? parseInt(qaMatch[1]) : 0;
    }

    data.visibleReviews = [];
    var reviewEls = document.querySelectorAll('[data-hook="review"]');
    for (var ri = 0; ri < reviewEls.length && ri < 10; ri++) {
      var rev = reviewEls[ri];
      var dateEl = rev.querySelector('[data-hook="review-date"]');
      var bodyEl = rev.querySelector('[data-hook="review-body"]');
      var ratingEl2 = rev.querySelector('[data-hook="review-star-rating"] .a-icon-alt');
      var verifiedEl = rev.querySelector('[data-hook="avp-badge"]');
      data.visibleReviews.push({
        date: dateEl ? dateEl.textContent.trim() : null,
        text: bodyEl ? bodyEl.textContent.trim().substring(0, 300) : null,
        rating: ratingEl2 ? parseFloat(ratingEl2.textContent) : null,
        verified: !!verifiedEl
      });
    }

    if (data.visibleReviews.length > 0) {
      var verified = 0;
      for (var vi = 0; vi < data.visibleReviews.length; vi++) {
        if (data.visibleReviews[vi].verified) verified++;
      }
      data.verifiedRatio = verified / data.visibleReviews.length;
    }

    data.marketplace = 'amazon';
    return data;
  },

  scrapeFlipkart: function() {
    var data = {};
    var sellerEl = document.querySelector('#sellerName span') ||
                   document.querySelector('.seller-name-container') ||
                   document.querySelector('._2crp98 a') ||
                   document.querySelector('[class*="sellerName"]') ||
                   document.querySelector('.oa-253D');
    data.sellerName = sellerEl ? sellerEl.textContent.trim() : null;

    var sellerRatingEl = document.querySelector('._3LWZlK._1BLPMq') ||
                         document.querySelector('[class*="sellerRating"]');
    data.sellerRating = sellerRatingEl ? parseFloat(sellerRatingEl.textContent) : null;

    var ratingEl = document.querySelector('._1lRcqv ._3LWZlK') ||
                   document.querySelector('div._3LWZlK');
    data.productRating = ratingEl ? parseFloat(ratingEl.textContent) : null;

    var reviewEl = document.querySelector('._2_R_DZ span') ||
                   document.querySelector('[class*="reviewCount"]');
    if (reviewEl) {
      var match = reviewEl.textContent.match(/([\d,]+)/);
      data.totalReviews = match ? parseInt(match[1].replace(/,/g, '')) : 0;
    }

    data.starBreakdown = {};
    var histRows = document.querySelectorAll('._3c3Px5');
    for (var hi = 0; hi < histRows.length; hi++) {
      var row = histRows[hi];
      var label = row.querySelector('._1GVME4');
      var count = row.querySelector('._1Hq_jU');
      if (label && count) {
        data.starBreakdown[label.textContent.trim() + 'star'] = parseInt(count.textContent.replace(/[^0-9]/g, '')) || 0;
      }
    }

    data.isAssured = !!document.querySelector('._2u9uOA, [class*="fAssured"], ._3Ei3hu');

    var sellerLink = document.querySelector('a[href*="/seller/"]');
    data.sellerProfileUrl = sellerLink ? sellerLink.href : null;
    if (data.sellerProfileUrl) {
      var idMatch = data.sellerProfileUrl.match(/\/seller\/([^?]+)/);
      data.sellerId = idMatch ? idMatch[1] : null;
    }

    data.hasMultipleSellers = !!document.querySelector('[class*="otherSellers"], ._1sPkAT');

    data.visibleReviews = [];
    var reviewEls = document.querySelectorAll('._1AtVbE .col');
    for (var ri = 0; ri < reviewEls.length && ri < 10; ri++) {
      var rev = reviewEls[ri];
      var bodyEl = rev.querySelector('._6K-7Co');
      var ratingEl2 = rev.querySelector('._3LWZlK');
      if (bodyEl) {
        data.visibleReviews.push({
          text: bodyEl.textContent.trim().substring(0, 300),
          rating: ratingEl2 ? parseFloat(ratingEl2.textContent) : null,
          verified: true
        });
      }
    }

    data.marketplace = 'flipkart';
    return data;
  },

  scrapeEbay: function() {
    var data = {};
    var sellerEl = document.querySelector('.x-sellercard-atf__info__about-seller a') ||
                   document.querySelector('#RightSummaryPanel .mbg-nw a') ||
                   document.querySelector('[data-testid="x-sellercard-atf"] a');
    data.sellerName = sellerEl ? sellerEl.textContent.trim() : null;

    var feedbackEl = document.querySelector('.x-sellercard-atf__data-item [data-testid="feedback-score"]') ||
                     document.querySelector('.mbg-l');
    data.feedbackScore = feedbackEl ? parseInt(feedbackEl.textContent.replace(/[^0-9]/g, '')) : null;

    var positivePctEl = document.querySelector('.x-sellercard-atf__data-item .ux-textspans--POSITIVE') ||
                        document.querySelector('.mbg-feedbackNumber .positive');
    data.positivePercent = positivePctEl ? parseFloat(positivePctEl.textContent) : null;

    var ratingEl = document.querySelector('.x-star-rating .ux-textspans--SECONDARY');
    data.productRating = ratingEl ? parseFloat(ratingEl.textContent) : null;

    var reviewEl = document.querySelector('[data-testid="x-stratosphere-item-count"]');
    data.totalReviews = reviewEl ? parseInt(reviewEl.textContent.replace(/[^0-9]/g, '')) : null;

    data.marketplace = 'ebay';
    return data;
  },

  scrapeWalmart: function() {
    var data = {};
    var sellerEl = document.querySelector('[itemprop="seller"] [itemprop="name"]') ||
                   document.querySelector('.seller-name') ||
                   document.querySelector('[data-testid="product-seller-info"] a');
    data.sellerName = sellerEl ? sellerEl.textContent.trim() : null;

    var ratingEl = document.querySelector('[itemprop="ratingValue"]') ||
                   document.querySelector('.stars-reviews-count-node');
    data.productRating = ratingEl ? parseFloat(ratingEl.getAttribute('content') || ratingEl.textContent) : null;

    data.marketplace = 'walmart';
    return data;
  },

  scrapeEtsy: function() {
    var data = {};
    var sellerEl = document.querySelector('.wt-text-body-01 a[href*="/shop/"]') ||
                   document.querySelector('[data-shop-name]');
    data.sellerName = sellerEl ? sellerEl.textContent.trim() : null;
    if (sellerEl && sellerEl.dataset.shopName) data.sellerName = sellerEl.dataset.shopName;

    var salesEl = document.querySelector('.shop-sales-count, [data-shop-info] span');
    data.totalSales = salesEl ? parseInt(salesEl.textContent.replace(/[^0-9]/g, '')) : null;

    var ratingEl = document.querySelector('.wt-badge--rating, [data-rating]');
    data.productRating = ratingEl ? parseFloat(ratingEl.textContent) : null;

    var reviewEl = document.querySelector('[data-reviews-count]');
    data.totalReviews = reviewEl ? parseInt(reviewEl.dataset.reviewsCount) : null;

    data.marketplace = 'etsy';
    return data;
  },

  scrapeAliExpress: function() {
    var data = {};
    var sellerEl = document.querySelector('.shop-name a') ||
                   document.querySelector('[class*="shopName"]');
    data.sellerName = sellerEl ? sellerEl.textContent.trim() : null;

    var positivePctEl = document.querySelector('[class*="positiveRate"]') ||
                        document.querySelector('.seller-positive-rate');
    data.positivePercent = positivePctEl ? parseFloat(positivePctEl.textContent) : null;

    var ratingEl = document.querySelector('[class*="productStar"]') ||
                   document.querySelector('.overview-rating-average');
    data.productRating = ratingEl ? parseFloat(ratingEl.textContent) : null;

    var reviewEl = document.querySelector('[class*="totalValidNum"]') ||
                   document.querySelector('.overview-rating-total');
    data.totalReviews = reviewEl ? parseInt(reviewEl.textContent.replace(/[^0-9]/g, '')) : null;

    data.marketplace = 'aliexpress';
    return data;
  },

  scrapeGeneric: function() {
    var data = {};
    var schemaScripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < schemaScripts.length; i++) {
      try {
        var json = JSON.parse(schemaScripts[i].textContent);
        var items = Array.isArray(json) ? json : [json];
        for (var j = 0; j < items.length; j++) {
          var item = items[j];
          if (item['@type'] === 'Product') {
            data.productName = item.name;
            if (item.aggregateRating) {
              data.productRating = parseFloat(item.aggregateRating.ratingValue) || null;
              data.totalReviews = parseInt(item.aggregateRating.reviewCount) || 0;
            }
            if (item.offers) {
              var offers = Array.isArray(item.offers) ? item.offers[0] : item.offers;
              data.sellerName = offers.seller && offers.seller.name ? offers.seller.name : null;
              data.price = offers.price;
            }
          }
        }
      } catch (e) {}
    }
    if (!data.sellerName) {
      var siteNameMeta = document.querySelector('meta[property="og:site_name"]');
      if (siteNameMeta) data.sellerName = siteNameMeta.getAttribute('content');
    }
    data.marketplace = 'generic';
    return data;
  },

  scrape: function(siteType) {
    var raw = {};
    try {
      switch (siteType) {
        case 'amazon': raw = this.scrapeAmazon(); break;
        case 'flipkart': raw = this.scrapeFlipkart(); break;
        case 'ebay': raw = this.scrapeEbay(); break;
        case 'walmart': raw = this.scrapeWalmart(); break;
        case 'etsy': raw = this.scrapeEtsy(); break;
        case 'aliexpress': raw = this.scrapeAliExpress(); break;
        default: raw = this.scrapeGeneric(); break;
      }
    } catch (e) {
      console.error('[DTS] Scrape error:', e);
      raw = { error: e.message, marketplace: siteType };
    }
    return raw;
  },

  parseOfferListingHTML: function(html) {
    var sellers = [];
    var parser = new DOMParser();
    var doc = parser.parseFromString(html, 'text/html');
    var offerRows = doc.querySelectorAll('.olpOffer');
    for (var i = 0; i < offerRows.length; i++) {
      var row = offerRows[i];
      var nameEl = row.querySelector('.olpSellerName a, .olpSellerName img');
      var priceEl = row.querySelector('.olpOfferPrice');
      var conditionEl = row.querySelector('.olpCondition');
      var ratingEl = row.querySelector('.olpSellerRatingLinks .a-icon-alt');
      var countEl = row.querySelector('.olpSellerRatingLinks a');
      var seller = {
        name: nameEl ? (nameEl.textContent.trim() || nameEl.getAttribute('alt') || 'Amazon') : 'Amazon',
        price: priceEl ? priceEl.textContent.trim() : null,
        condition: conditionEl ? conditionEl.textContent.trim() : null,
        rating: ratingEl ? parseFloat(ratingEl.textContent) : null,
        feedbackCount: countEl ? parseInt(countEl.textContent.replace(/[^0-9]/g, '')) : null,
        fba: /fulfilled by amazon/i.test(row.textContent)
      };
      sellers.push(seller);
    }
    return sellers;
  }
};
