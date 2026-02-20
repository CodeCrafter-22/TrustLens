// ─── ANOMALY DETECTOR (reference; content.js inlines a self-contained copy) ───
// No import/export — plain var.

var AnomalyDetector = {

  analyzeRatingDistribution: function(starBreakdown) {
    var result = { score: 100, flags: [], distributionType: 'normal' };
    var keys = Object.keys(starBreakdown);
    if (keys.length < 3) return result;

    var total = 0;
    var dist = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      var star = key.replace('star', '');
      dist[star] = starBreakdown[key] || 0;
      total += dist[star];
    }
    if (total === 0) return result;

    var props = {};
    for (var s in dist) { props[s] = dist[s] / total; }

    if (props['5'] > 0.85 && (props['2'] + props['3'] + props['4']) < 0.08) {
      result.flags.push({ type: 'EXTREME_5_STAR_SPIKE', severity: 'HIGH',
        description: (props['5'] * 100).toFixed(0) + '% five-star reviews with almost no mid-range ratings' });
      result.score -= 30;
    }

    var middleRatings = props['2'] + props['3'] + props['4'];
    if (props['5'] > 0.60 && props['1'] > 0.10 && middleRatings < 0.15) {
      result.flags.push({ type: 'BIMODAL_DISTRIBUTION', severity: 'HIGH',
        description: 'Polarized ratings suggest review manipulation or competitor brigading' });
      result.score -= 25;
      result.distributionType = 'bimodal';
    }

    if (props['5'] > 0.95 && total > 100) {
      result.flags.push({ type: 'IMPLAUSIBLY_PERFECT', severity: 'MODERATE',
        description: 'Over 95% five-star ratings is statistically abnormal for real sellers' });
      result.score -= 15;
    }

    if (total > 50 && props['2'] < 0.02 && props['3'] < 0.02) {
      result.flags.push({ type: 'MISSING_MID_RATINGS', severity: 'MODERATE',
        description: 'Abnormally few 2-3 star reviews — possible manipulation' });
      result.score -= 10;
    }

    var expected = { '5': 0.65, '4': 0.20, '3': 0.08, '2': 0.04, '1': 0.03 };
    var chiSquare = 0;
    for (var star in expected) {
      var observed = props[star] || 0;
      var exp = expected[star];
      chiSquare += Math.pow(observed - exp, 2) / exp;
    }
    if (chiSquare > 20 && props['5'] > 0.80) {
      result.flags.push({ type: 'ABNORMAL_CHI_SQUARE', severity: 'MODERATE',
        description: 'Rating distribution deviates significantly from expected pattern (χ²=' + chiSquare.toFixed(1) + ')' });
      result.score -= 10;
    }

    result.score = Math.max(0, Math.min(100, result.score));
    result.chiSquare = chiSquare;
    return result;
  },

  analyzeReviewDates: function(reviews) {
    var result = { score: 100, flags: [], burstDetected: false };
    var validDates = [];
    for (var i = 0; i < reviews.length; i++) {
      if (!reviews[i].date) continue;
      var d = new Date(reviews[i].date.replace(/Reviewed in [A-Za-z]+ on /i, ''));
      if (!isNaN(d.getTime())) validDates.push(d);
    }
    if (validDates.length < 3) return result;

    validDates.sort(function(a, b) { return a - b; });
    var BURST_WINDOW_MS = 72 * 60 * 60 * 1000;
    var maxCluster = 1;
    for (var i = 0; i < validDates.length; i++) {
      var cluster = 1;
      for (var j = i + 1; j < validDates.length; j++) {
        if (validDates[j] - validDates[i] <= BURST_WINDOW_MS) cluster++;
        else break;
      }
      if (cluster > maxCluster) maxCluster = cluster;
    }

    if (maxCluster >= 3 && validDates.length >= 5) {
      var burstPct = maxCluster / validDates.length;
      if (burstPct > 0.5) {
        result.burstDetected = true;
        result.flags.push({ type: 'REVIEW_BURST', severity: 'HIGH',
          description: maxCluster + ' reviews posted within 72 hours — suspected coordinated campaign' });
        result.score -= 35;
      }
    }
    result.score = Math.max(0, result.score);
    return result;
  },

  analyzeReviewText: function(reviews) {
    var result = { score: 100, flags: [], repetitiveLanguage: false };
    var texts = [];
    for (var i = 0; i < reviews.length; i++) {
      if (reviews[i].text && reviews[i].text.length > 20)
        texts.push(reviews[i].text.toLowerCase());
    }
    if (texts.length < 3) return result;

    function tokenize(text) {
      return text.split(/\s+/).filter(function(w) { return w.length > 3; });
    }
    function jaccard(a, b) {
      var setA = new Set(tokenize(a));
      var setB = new Set(tokenize(b));
      var inter = 0;
      setA.forEach(function(x) { if (setB.has(x)) inter++; });
      var union = new Set(tokenize(a).concat(tokenize(b)));
      return union.size === 0 ? 0 : inter / union.size;
    }

    var highSimilarityPairs = 0, totalPairs = 0;
    for (var i = 0; i < texts.length; i++) {
      for (var j = i + 1; j < texts.length; j++) {
        if (jaccard(texts[i], texts[j]) > 0.4) highSimilarityPairs++;
        totalPairs++;
      }
    }
    if (totalPairs > 0 && highSimilarityPairs / totalPairs > 0.3) {
      result.repetitiveLanguage = true;
      result.flags.push({ type: 'REPETITIVE_LANGUAGE', severity: 'HIGH',
        description: 'Multiple reviews share suspiciously similar phrasing — possible templated fake reviews' });
      result.score -= 30;
    }

    var shortReviews = texts.filter(function(t) { return tokenize(t).length < 8; });
    if (shortReviews.length / texts.length > 0.6) {
      result.flags.push({ type: 'LOW_QUALITY_REVIEWS', severity: 'LOW',
        description: 'Majority of reviews are very short and lack detail' });
      result.score -= 10;
    }

    var verifiedCount = 0;
    for (var v = 0; v < reviews.length; v++) { if (reviews[v].verified) verifiedCount++; }
    if (reviews.length > 5 && verifiedCount / reviews.length < 0.3) {
      result.flags.push({ type: 'LOW_VERIFIED_RATIO', severity: 'MODERATE',
        description: 'Less than 30% of visible reviews are verified purchases' });
      result.score -= 15;
    }
    result.score = Math.max(0, result.score);
    return result;
  },

  buildSentimentPayload: function(reviews) {
    var texts = [];
    for (var i = 0; i < reviews.length && i < 8; i++) {
      if (reviews[i].text)
        texts.push({ text: reviews[i].text.substring(0, 200), rating: reviews[i].rating });
    }
    return texts;
  },

  computeAnomalyScore: function(scraped) {
    var allFlags = [];
    var scores = [];

    if (scraped.starBreakdown && Object.keys(scraped.starBreakdown).length > 0) {
      var distResult = this.analyzeRatingDistribution(scraped.starBreakdown);
      scores.push(distResult.score);
      for (var i = 0; i < distResult.flags.length; i++) allFlags.push(distResult.flags[i]);
    }

    if (scraped.visibleReviews && scraped.visibleReviews.length > 0) {
      var tempResult = this.analyzeReviewDates(scraped.visibleReviews);
      scores.push(tempResult.score);
      if (tempResult.burstDetected) {
        for (var t = 0; t < tempResult.flags.length; t++) allFlags.push(tempResult.flags[t]);
      }
      var textResult = this.analyzeReviewText(scraped.visibleReviews);
      scores.push(textResult.score);
      for (var f = 0; f < textResult.flags.length; f++) allFlags.push(textResult.flags[f]);
    }

    var avgScore = scores.length > 0
      ? scores.reduce(function(a, b) { return a + b; }, 0) / scores.length
      : 70;

    var highFlags = allFlags.filter(function(f) { return f.severity === 'HIGH'; });
    var modFlags = allFlags.filter(function(f) { return f.severity === 'MODERATE'; });

    return {
      authenticityScore: Math.round(avgScore),
      totalFlags: allFlags.length,
      highSeverityFlags: highFlags.length,
      flags: allFlags,
      hasSuspiciousPatterns: allFlags.length > 0,
      verdict: highFlags.length >= 2 ? 'HIGHLY_SUSPICIOUS'
              : highFlags.length === 1 || modFlags.length >= 2 ? 'SUSPICIOUS'
              : allFlags.length > 0 ? 'MINOR_CONCERNS'
              : 'CLEAN'
    };
  }
};
