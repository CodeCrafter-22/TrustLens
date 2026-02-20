// ─── RETURN ANALYZER (reference; content.js inlines a self-contained copy) ───
// Analyzes "Frequently Returned Item" signals and "Customers Say" summaries
// Uses Groq/Gemini API (same as sentiment analysis) to classify WHY items are returned
// Falls back to keyword matching if no API key configured

var ReturnAnalyzer = {

  RETURN_CATEGORIES: {
    'SIZE_FIT':       { label: 'Size/Fit Issues',     icon: '📏', keywords: ['size','fit','small','large','tight','loose','narrow','wide','length','too big','too small'] },
    'QUALITY':        { label: 'Poor Quality',         icon: '⚠️', keywords: ['quality','cheap','broke','broken','defect','defective','flimsy','poor','bad','inferior'] },
    'COUNTERFEIT':    { label: 'Fake/Counterfeit',     icon: '🚫', keywords: ['fake','counterfeit','replica','not genuine','not original','knockoff','not authentic','different from'] },
    'NOT_AS_DESC':    { label: 'Not As Described',     icon: '📋', keywords: ['not as described','different','wrong','misleading','not what','not match','inaccurate','false'] },
    'DAMAGED':        { label: 'Arrived Damaged',      icon: '📦', keywords: ['damaged','broken','cracked','bent','scratched','dented','arrived broken'] },
    'PERFORMANCE':    { label: 'Performance Issues',   icon: '⚡', keywords: ['does not work','doesnt work','stopped working','malfunction','not working','dead on arrival','doa'] },
    'CHANGED_MIND':   { label: 'Changed Mind',         icon: '💭', keywords: ['changed mind','no longer needed','accidentally','ordered by mistake','duplicate'] }
  },

  // ── LOCAL KEYWORD ANALYSIS (no API needed) ───────────────────────────────
  analyzeLocally: function(customersSayText, visibleReviews) {
    var result = {
      detectedCategories: [],
      riskLevel: 'LOW',
      primaryConcern: null,
      localAnalysis: true
    };

    var combinedText = (customersSayText || '').toLowerCase() + ' ';
    if (visibleReviews) {
      visibleReviews.forEach(function(r) {
        if (r.text) combinedText += r.text.toLowerCase() + ' ';
      });
    }

    if (!combinedText.trim()) return result;

    var categoryScores = {};
    for (var cat in ReturnAnalyzer.RETURN_CATEGORIES) {
      var keywords = ReturnAnalyzer.RETURN_CATEGORIES[cat].keywords;
      var hits = keywords.filter(function(kw){ return combinedText.includes(kw); }).length;
      if (hits > 0) categoryScores[cat] = hits;
    }

    var sorted = Object.keys(categoryScores).sort(function(a,b){ return categoryScores[b]-categoryScores[a]; });
    result.detectedCategories = sorted.slice(0, 3).map(function(cat) {
      return { category: cat, label: ReturnAnalyzer.RETURN_CATEGORIES[cat].label,
               icon: ReturnAnalyzer.RETURN_CATEGORIES[cat].icon, hits: categoryScores[cat] };
    });

    if (result.detectedCategories.length > 0) {
      result.primaryConcern = result.detectedCategories[0];
      var primary = result.detectedCategories[0].category;
      result.riskLevel = (primary === 'COUNTERFEIT' || primary === 'NOT_AS_DESC') ? 'HIGH'
        : (primary === 'QUALITY' || primary === 'PERFORMANCE') ? 'MODERATE' : 'LOW';
    }

    return result;
  },

  // ── BUILD API PROMPT for return reason classification ────────────────────
  buildReturnAnalysisPrompt: function(customersSayText, visibleReviews, frequentlyReturnedText) {
    var reviewTexts = (visibleReviews || []).filter(function(r){ return r.text; }).slice(0, 6)
      .map(function(r, i){ return (i+1) + '. [' + (r.rating||'?') + '★] ' + r.text.substring(0,200); }).join('\n');

    return 'Analyze this product review data and classify the PRIMARY return reasons.\n\n' +
      (frequentlyReturnedText ? 'Platform warning: "' + frequentlyReturnedText + '"\n\n' : '') +
      (customersSayText ? 'Amazon customers say: ' + customersSayText + '\n\n' : '') +
      (reviewTexts ? 'Sample reviews:\n' + reviewTexts + '\n\n' : '') +
      'Respond ONLY with valid JSON, no markdown:\n' +
      '{"primaryReturnReason":"SIZE_FIT|QUALITY|COUNTERFEIT|NOT_AS_DESC|DAMAGED|PERFORMANCE|CHANGED_MIND|NONE",' +
      '"secondaryReasons":["REASON1","REASON2"],' +
      '"isCounterfeitRisk":false,' +
      '"returnRiskLevel":"LOW|MODERATE|HIGH",' +
      '"summary":"one sentence explanation for the buyer",' +
      '"buyerWarning":"one sentence actionable warning or null"}';
  },

  // ── MERGE LOCAL + AI RESULTS ──────────────────────────────────────────────
  mergeResults: function(localResult, aiResult) {
    if (!aiResult || !aiResult.primaryReturnReason) return localResult;
    var categories = ReturnAnalyzer.RETURN_CATEGORIES;
    var merged = {
      detectedCategories: localResult.detectedCategories,
      riskLevel: aiResult.returnRiskLevel || localResult.riskLevel,
      primaryConcern: aiResult.primaryReturnReason !== 'NONE' ? {
        category: aiResult.primaryReturnReason,
        label: (categories[aiResult.primaryReturnReason] || {}).label || aiResult.primaryReturnReason,
        icon: (categories[aiResult.primaryReturnReason] || {}).icon || '⚠️'
      } : null,
      summary: aiResult.summary || null,
      buyerWarning: aiResult.buyerWarning || null,
      isCounterfeitRisk: aiResult.isCounterfeitRisk || false,
      aiEnhanced: true,
      localAnalysis: false
    };
    return merged;
  }
};
