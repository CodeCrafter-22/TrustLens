// ─── TRUST ENGINE (reference; content.js inlines a self-contained copy) ───────
// No import/export — plain var.

var TrustEngine = {

  WEIGHTS: {
    reviewAuthenticity: 0.30,
    delivery:           0.20,
    rating:             0.15,
    returnRefund:       0.15,
    responsiveness:     0.10,
    longevity:          0.10
  },

  calculateTrustScore: function(sellerData, anomalyData) {
    var rating          = parseFloat(sellerData.productRating || sellerData.rating || 3.5);
    var totalReviews    = parseInt(sellerData.totalReviews || 0);
    var deliveryScore   = parseFloat(sellerData.deliveryScore || 70);
    var returnRate      = parseFloat(sellerData.returnRate || 15);
    var refundRate      = parseFloat(sellerData.refundRate || 10);
    var responseTime    = parseFloat(sellerData.responseTime || 24);
    var yearsActive     = parseFloat(sellerData.yearsActive || 1);

    var reviewAuthScore = anomalyData ? anomalyData.authenticityScore : 70;
    if (sellerData.verifiedRatio && sellerData.verifiedRatio > 0.8) reviewAuthScore = Math.min(100, reviewAuthScore + 5);
    if (sellerData.fulfilledByAmazon) reviewAuthScore = Math.min(100, reviewAuthScore + 5);
    if (totalReviews < 10) reviewAuthScore = Math.min(reviewAuthScore, 60);

    var deliveryScoreCalc = deliveryScore;
    if (sellerData.fulfilledByAmazon) deliveryScoreCalc = Math.max(deliveryScoreCalc, 85);
    if (sellerData.isAssured) deliveryScoreCalc = Math.max(deliveryScoreCalc, 82);

    var CONFIDENCE = 100;
    var GLOBAL_MEAN = 3.8;
    var bayesianRating = ((CONFIDENCE * GLOBAL_MEAN) + (rating * totalReviews)) / (CONFIDENCE + totalReviews);
    var ratingScore = ((bayesianRating - 1) / 4) * 100;

    if (sellerData.isAmazonChoice) ratingScore = Math.min(100, ratingScore + 3);
    if (sellerData.isBestSeller) ratingScore = Math.min(100, ratingScore + 2);

    var returnRefundScore = 100 - (returnRate * 2.5) - (refundRate * 1.5);
    returnRefundScore = Math.max(0, Math.min(100, returnRefundScore));

    var responseScore;
    if (responseTime <= 1)       responseScore = 100;
    else if (responseTime <= 3)  responseScore = 90;
    else if (responseTime <= 6)  responseScore = 80;
    else if (responseTime <= 12) responseScore = 70;
    else if (responseTime <= 24) responseScore = 55;
    else if (responseTime <= 48) responseScore = 35;
    else                         responseScore = 10;

    var longevityScore = Math.min(100, Math.log(yearsActive + 1) / Math.log(11) * 100);

    var finalScore = Math.round(
      reviewAuthScore   * this.WEIGHTS.reviewAuthenticity +
      deliveryScoreCalc * this.WEIGHTS.delivery +
      ratingScore       * this.WEIGHTS.rating +
      returnRefundScore * this.WEIGHTS.returnRefund +
      responseScore     * this.WEIGHTS.responsiveness +
      longevityScore    * this.WEIGHTS.longevity
    );
    finalScore = Math.max(0, Math.min(100, finalScore));

    var riskLevel, riskColor, riskBg;
    if (finalScore >= 75)      { riskLevel = 'LOW';      riskColor = '#22c55e'; riskBg = 'rgba(34,197,94,0.12)'; }
    else if (finalScore >= 45) { riskLevel = 'MODERATE'; riskColor = '#f59e0b'; riskBg = 'rgba(245,158,11,0.12)'; }
    else                       { riskLevel = 'HIGH';     riskColor = '#ef4444'; riskBg = 'rgba(239,68,68,0.12)'; }

    var grade;
    if (finalScore >= 90) grade = 'A+';
    else if (finalScore >= 80) grade = 'A';
    else if (finalScore >= 70) grade = 'B+';
    else if (finalScore >= 60) grade = 'B';
    else if (finalScore >= 45) grade = 'C';
    else grade = 'D';

    var storedHistory = sellerData.history || [];
    var trend, trendIcon, trendColor;
    if (storedHistory.length >= 2) {
      var prev = storedHistory[storedHistory.length - 2].score;
      var diff = finalScore - prev;
      if (diff >= 3)       { trend = 'RISING';  trendIcon = '↑'; trendColor = '#22c55e'; }
      else if (diff <= -3) { trend = 'FALLING'; trendIcon = '↓'; trendColor = '#ef4444'; }
      else                 { trend = 'STABLE';  trendIcon = '→'; trendColor = '#94a3b8'; }
    } else {
      trend = 'STABLE'; trendIcon = '→'; trendColor = '#94a3b8';
    }

    var trendData = [];
    var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var now = new Date();
    for (var i = 5; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      var monthKey = months[d.getMonth()] + ' ' + d.getFullYear().toString().slice(2);
      var historicalEntry = null;
      for (var h = 0; h < storedHistory.length; h++) {
        if (storedHistory[h].month === monthKey) { historicalEntry = storedHistory[h]; break; }
      }
      trendData.push({ month: months[d.getMonth()], score: historicalEntry ? historicalEntry.score : finalScore });
    }

    var aiVerdict = this.generateVerdict(finalScore, riskLevel, anomalyData, sellerData);

    var stabilityIndex = 100;
    if (storedHistory.length >= 3) {
      var scoresList = storedHistory.map(function(h) { return h.score; });
      var mean = scoresList.reduce(function(a,b){return a+b;},0)/scoresList.length;
      var variance = scoresList.reduce(function(a,b){return a+Math.pow(b-mean,2);},0)/scoresList.length;
      var stddev = Math.sqrt(variance);
      stabilityIndex = Math.max(0, Math.round(100 - stddev * 2));
    }

    var responseLabel;
    if (responseTime <= 1) responseLabel = '< 1 hr';
    else if (responseTime <= 3) responseLabel = '< 3 hrs';
    else if (responseTime <= 6) responseLabel = '< 6 hrs';
    else if (responseTime <= 12) responseLabel = '< 12 hrs';
    else if (responseTime <= 24) responseLabel = '< 24 hrs';
    else responseLabel = Math.round(responseTime/24) + '+ days';

    var reviewsLabel;
    if (totalReviews >= 1000000) reviewsLabel = (totalReviews/1000000).toFixed(1) + 'M reviews';
    else if (totalReviews >= 1000) reviewsLabel = (totalReviews/1000).toFixed(1) + 'K reviews';
    else reviewsLabel = totalReviews + ' reviews';

    return {
      finalScore: finalScore,
      breakdown: {
        reviewAuthenticity: { score: Math.round(reviewAuthScore),  weight: 30, label: 'Review Authenticity' },
        delivery:           { score: Math.round(deliveryScoreCalc), weight: 20, label: 'Delivery Performance' },
        rating:             { score: Math.round(ratingScore),       weight: 15, label: 'Overall Rating' },
        returnRefund:       { score: Math.round(returnRefundScore), weight: 15, label: 'Return & Refund Rate' },
        responsiveness:     { score: Math.round(responseScore),     weight: 10, label: 'Seller Responsiveness' },
        longevity:          { score: Math.round(longevityScore),     weight: 10, label: 'Account Longevity' }
      },
      riskLevel:      riskLevel,
      riskColor:      riskColor,
      riskBg:         riskBg,
      grade:          grade,
      trend:          trend,
      trendIcon:      trendIcon,
      trendColor:     trendColor,
      trendData:      trendData,
      stabilityIndex: stabilityIndex,
      anomalyReport:  anomalyData || { totalFlags: 0, flags: [], hasSuspiciousPatterns: false, verdict: 'CLEAN' },
      aiVerdict:      aiVerdict,
      metrics: {
        responseTimeLabel: responseLabel,
        reviewsLabel:      reviewsLabel,
        yearsLabel:        yearsActive + ' year' + (yearsActive !== 1 ? 's' : '') + ' active',
        returnRateLabel:   returnRate + '% return rate',
        refundRateLabel:   refundRate + '% refund rate',
        deliveryLabel:     Math.round(deliveryScoreCalc) + '% delivery score',
        ratingLabel:       rating.toFixed(1) + ' / 5.0'
      },
      comparisonReady: true,
      bayesianRating:  parseFloat(bayesianRating.toFixed(2)),
      dataQuality:     this.assessDataQuality(sellerData)
    };
  },

  generateVerdict: function(score, riskLevel, anomalyData, sellerData) {
    var parts = [];
    if (score >= 85) parts.push('Highly reliable seller');
    else if (score >= 70) parts.push('Generally trustworthy seller');
    else if (score >= 50) parts.push('Moderate risk seller');
    else parts.push('High-risk seller');

    if (anomalyData) {
      if (anomalyData.verdict === 'HIGHLY_SUSPICIOUS') parts.push('with strong fake review indicators');
      else if (anomalyData.verdict === 'SUSPICIOUS') parts.push('with suspicious review patterns');
      else if (anomalyData.verdict === 'CLEAN' && score >= 75) parts.push('with authentic review profile');
    }
    if (sellerData.fulfilledByAmazon) parts.push('— shipment handled by Amazon');
    if (sellerData.isAmazonChoice) parts.push("— Amazon's Choice badge");

    var flagMessages = {
      'EXTREME_5_STAR_SPIKE': 'extreme 5-star concentration detected',
      'BIMODAL_DISTRIBUTION': 'polarized rating pattern detected',
      'REVIEW_BURST': 'coordinated review burst detected',
      'REPETITIVE_LANGUAGE': 'templated review language found',
      'LOW_VERIFIED_RATIO': 'low verified purchase ratio'
    };
    if (anomalyData && anomalyData.flags) {
      var highFlags = anomalyData.flags.filter(function(f){ return f.severity === 'HIGH'; });
      if (highFlags.length > 0) {
        var hasFake = false;
        for (var p = 0; p < parts.length; p++) { if (parts[p].indexOf('fake') !== -1) hasFake = true; }
        if (!hasFake) parts.push('— ' + (flagMessages[highFlags[0].type] || 'anomalies detected'));
      }
    }
    return parts.join(' ');
  },

  assessDataQuality: function(sellerData) {
    var fields = ['productRating','totalReviews','starBreakdown','sellerName','visibleReviews'];
    var present = [];
    for (var i = 0; i < fields.length; i++) {
      var v = sellerData[fields[i]];
      if (v !== null && v !== undefined && (typeof v !== 'object' || Object.keys(v).length > 0))
        present.push(fields[i]);
    }
    var missingFields = [];
    for (var j = 0; j < fields.length; j++) {
      if (present.indexOf(fields[j]) === -1) missingFields.push(fields[j]);
    }
    return {
      score: Math.round((present.length / fields.length) * 100),
      label: present.length >= 4 ? 'HIGH' : present.length >= 2 ? 'MEDIUM' : 'LOW',
      missingFields: missingFields
    };
  },

  compareSellers: function(result1, result2, name1, name2) {
    var n1 = name1 || 'Seller 1';
    var n2 = name2 || 'Seller 2';
    var scoreDiff = Math.abs(result1.finalScore - result2.finalScore);
    var winner = result1.finalScore > result2.finalScore ? 1
               : result1.finalScore < result2.finalScore ? 2 : 'tie';

    var adv1 = [], adv2 = [];
    var categories = Object.keys(result1.breakdown);
    for (var c = 0; c < categories.length; c++) {
      var cat = categories[c];
      var s1 = result1.breakdown[cat].score;
      var s2 = result2.breakdown[cat].score;
      var label = result1.breakdown[cat].label;
      if (s1 > s2 + 5) adv1.push(label + ' (' + s1 + ' vs ' + s2 + ')');
      else if (s2 > s1 + 5) adv2.push(label + ' (' + s2 + ' vs ' + s1 + ')');
    }

    var rec;
    if (winner === 'tie') rec = 'Both sellers are roughly equivalent in trust score.';
    else {
      var winnerName = winner === 1 ? n1 : n2;
      var winnerAdvantages = winner === 1 ? adv1 : adv2;
      rec = winnerName + ' is the safer choice — ' + scoreDiff + ' points higher';
      if (winnerAdvantages.length > 0) {
        var labels = [];
        for (var a = 0; a < Math.min(2, winnerAdvantages.length); a++)
          labels.push(winnerAdvantages[a].split(' (')[0]);
        rec += ' with better ' + labels.join(' and ');
      }
    }

    var categoryScores = [];
    for (var k = 0; k < categories.length; k++) {
      var catKey = categories[k];
      categoryScores.push({
        label: result1.breakdown[catKey].label,
        score1: result1.breakdown[catKey].score,
        score2: result2.breakdown[catKey].score
      });
    }
    return { winner: winner, scoreDiff: scoreDiff,
             advantages: { seller1: adv1, seller2: adv2 },
             recommendation: rec,
             categoryScores: categoryScores
           };
  },

  formatScore: function(score, grade) { return score + ' (' + grade + ')'; },
  getRiskEmoji: function(riskLevel) {
    return { LOW: '🟢', MODERATE: '🟡', HIGH: '🔴' }[riskLevel] || '⚪';
  }
};
