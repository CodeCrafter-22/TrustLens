'use strict';
importScripts('firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js', 'firebase-config.js');

// ─── SUPPORTED SITES REGISTRY ────────────────────────────────────────────────
var SUPPORTED_SITES = {
  "amazon.in":       { name: "Amazon India",    type: "amazon",    icon: "🛒" },
  "amazon.com":      { name: "Amazon US",        type: "amazon",    icon: "🛒" },
  "amazon.co.uk":    { name: "Amazon UK",        type: "amazon",    icon: "🛒" },
  "amazon.de":       { name: "Amazon Germany",   type: "amazon",    icon: "🛒" },
  "amazon.fr":       { name: "Amazon France",    type: "amazon",    icon: "🛒" },
  "amazon.ca":       { name: "Amazon Canada",    type: "amazon",    icon: "🛒" },
  "amazon.com.au":   { name: "Amazon Australia", type: "amazon",    icon: "🛒" },
  "flipkart.com":    { name: "Flipkart",         type: "flipkart",  icon: "🛍️" },
  "myntra.com":      { name: "Myntra",           type: "myntra",    icon: "👗" },
  "meesho.com":      { name: "Meesho",           type: "meesho",    icon: "🏪" },
  "snapdeal.com":    { name: "Snapdeal",         type: "snapdeal",  icon: "🎯" },
  "ajio.com":        { name: "Ajio",             type: "ajio",      icon: "👔" },
  "nykaa.com":       { name: "Nykaa",            type: "nykaa",     icon: "💄" },
  "ebay.com":        { name: "eBay US",          type: "ebay",      icon: "🔨" },
  "ebay.co.uk":      { name: "eBay UK",          type: "ebay",      icon: "🔨" },
  "walmart.com":     { name: "Walmart",          type: "walmart",   icon: "🏬" },
  "etsy.com":        { name: "Etsy",             type: "etsy",      icon: "🎨" },
  "bestbuy.com":     { name: "Best Buy",         type: "bestbuy",   icon: "💻" },
  "target.com":      { name: "Target",           type: "target",    icon: "🎯" },
  "newegg.com":      { name: "Newegg",           type: "newegg",   icon: "🖥️" },
  "shopee.com":      { name: "Shopee",           type: "shopee",    icon: "🛒" },
  "lazada.com":      { name: "Lazada",           type: "lazada",    icon: "📦" },
  "aliexpress.com":  { name: "AliExpress",       type: "aliexpress",icon: "🌐" },
  "temu.com":        { name: "Temu",             type: "temu",      icon: "🎁" },
  "shein.com":       { name: "Shein",            type: "shein",     icon: "👗" },
  "noon.com":        { name: "Noon",             type: "noon",     icon: "☀️" },
  "namshi.com":      { name: "Namshi",           type: "namshi",    icon: "👠" },
  "zalando.com":     { name: "Zalando",          type: "zalando",   icon: "👟" },
  "otto.de":         { name: "Otto",             type: "otto",      icon: "🏪" },
  "cdiscount.com":   { name: "Cdiscount",        type: "cdiscount", icon: "💰" },
  "rakuten.com":     { name: "Rakuten",          type: "rakuten",  icon: "🛍️" },
  "jd.com":          { name: "JD.com",           type: "jd",        icon: "🏪" },
  "indiamart.com":   { name: "IndiaMart",        type: "indiamart", icon: "🏭" }
};

function detectSite(hostname) {
  for (var domain in SUPPORTED_SITES) {
    if (hostname.endsWith(domain)) return { domain: domain, config: SUPPORTED_SITES[domain] };
  }
  return null;
}

function isProductPage(url, siteType) {
  var productPatterns = {
    amazon:     [/\/dp\/[A-Z0-9]{10}/, /\/gp\/product\//, /\/gp\/aw\/d\//],
    flipkart:   [/\/p\/[a-z0-9]+/, /itm[a-z0-9]+/i],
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

// ─── MESSAGE ROUTER ──────────────────────────────────────────────────────────
chrome.runtime.onMessage.addListener(function(msg, sender, sendResponse) {
  var action = msg.action;

  if (action === 'SAVE_SELLER') { handleSaveSeller(msg.sellerData, sendResponse); return true; }
  if (action === 'REMOVE_SELLER') { handleRemoveSeller(msg.sellerId, sendResponse); return true; }
  if (action === 'GET_SAVED_SELLERS') { handleGetSaved(sendResponse); return true; }
  if (action === 'SET_USER') {
    chrome.storage.local.set({ tl_user: msg.user }, function(){ sendResponse({ success:true }); });
    return true;
  }
  if (action === 'GET_USER') {
    chrome.storage.local.get('tl_user', function(r){ sendResponse({ user: r.tl_user||null }); });
    return true;
  }
  if (action === 'LOGOUT') {
    chrome.storage.local.remove('tl_user', function(){ sendResponse({ success:true }); });
    return true;
  }
  if (action === 'OPEN_TAB') { chrome.tabs.create({ url: msg.url }); return false; }
  if (action === 'OPEN_LOGIN_POPUP') {
    chrome.action.openPopup ? chrome.action.openPopup() : null;
    return false;
  }
  if (action === 'FETCH_OFFER_LISTING') { handleFetchOfferListing(msg.asin, msg.marketplace, sendResponse); return true; }
  if (action === 'ANALYZE_SENTIMENT') { handleSentimentAnalysis(msg.reviews, msg.sellerId, sendResponse); return true; }
  if (action === 'ANALYZE_RETURN_REASONS') { handleReturnAnalysis(msg.prompt, msg.sellerId, sendResponse); return true; }
  if (action === 'CROSS_PLATFORM_LOOKUP') { handleCrossPlatformLookup(msg.sellerName, msg.currentMarketplace, sendResponse); return true; }
  if (action === 'COMPARE_WITH_SAVED') { handleCompareWithSaved(msg.savedSellerId, sender.tab, sendResponse); return true; }
  if (action === 'GET_ENABLED_SITES') {
    chrome.storage.local.get(['tl_enabled_sites','tl_user_sites'], function(r){
      sendResponse({ enabledSites: r.tl_enabled_sites||{}, userSites: r.tl_user_sites||{} });
    }); return true;
  }
  if (action === 'SET_SITE_ENABLED') {
    chrome.storage.local.get('tl_enabled_sites', function(r){
      var sites = r.tl_enabled_sites||{}; sites[msg.domain] = msg.enabled;
      chrome.storage.local.set({ tl_enabled_sites: sites }, function(){ sendResponse({ success:true }); });
    }); return true;
  }
  if (action === 'ADD_USER_SITE') {
    chrome.storage.local.get('tl_user_sites', function(r){
      var sites = r.tl_user_sites||{};
      sites[msg.domain] = { name:msg.name, type:'generic', icon:'🛒', userAdded:true };
      chrome.storage.local.set({ tl_user_sites: sites }, function(){ sendResponse({ success:true }); });
    }); return true;
  }
  if (action === 'REMOVE_USER_SITE') {
    chrome.storage.local.get('tl_user_sites', function(r){
      var sites = r.tl_user_sites||{}; delete sites[msg.domain];
      chrome.storage.local.set({ tl_user_sites: sites }, function(){ sendResponse({ success:true }); });
    }); return true;
  }
});

// ─── SAVE / REMOVE SELLERS ───────────────────────────────────────────────────
function handleSaveSeller(sellerData, sendResponse) {
  chrome.storage.local.get(['tl_user','tl_saved_sellers'], function(r) {
    if (!r.tl_user) { sendResponse({ success:false, error:'NOT_LOGGED_IN' }); return; }
    var saved = r.tl_saved_sellers || [];
    if (saved.length >= 10) { sendResponse({ success:false, error:'LIMIT_REACHED' }); return; }
    if (saved.some(function(s){ return s.sellerId === sellerData.sellerId; })) {
      sendResponse({ success:false, error:'ALREADY_SAVED' }); return;
    }
    saved.push(sellerData);
    // Save locally
    chrome.storage.local.set({ tl_saved_sellers: saved }, function(){
      // Also save to Firestore
      saveSellerToFirestore(r.tl_user.uid, sellerData, function(err) {
        if (err) console.error('[TrustLens] Firestore save failed:', err);
      });
      sendResponse({ success:true });
    });
  });
}

function saveSellerToFirestore(uid, sellerData, callback) {
  try {
    if (typeof firebase === 'undefined' || !firebase.firestore) { callback('firebase not loaded'); return; }
    var db = firebase.firestore();
    var docData = {
      sellerId:       sellerData.sellerId,
      name:           sellerData.name || 'Unknown Seller',
      marketplace:    sellerData.marketplace || 'unknown',
      marketplaceIcon:sellerData.marketplaceIcon || '🛒',
      url:            sellerData.url || '',
      productName:    sellerData.productName || null,
      savedAt:        firebase.firestore.FieldValue.serverTimestamp(),
      // Trust score data
      finalScore:     sellerData.scoreResult ? sellerData.scoreResult.finalScore : null,
      grade:          sellerData.scoreResult ? sellerData.scoreResult.grade : null,
      riskLevel:      sellerData.scoreResult ? sellerData.scoreResult.riskLevel : null,
      trend:          sellerData.scoreResult ? sellerData.scoreResult.trend : null,
      breakdown:      sellerData.scoreResult ? sellerData.scoreResult.breakdown : null,
      metrics:        sellerData.scoreResult ? sellerData.scoreResult.metrics : null,
      stabilityIndex: sellerData.scoreResult ? sellerData.scoreResult.stabilityIndex : null,
      // Anomaly / fake review data
      anomalyFlags:   sellerData.anomalyData ? sellerData.anomalyData.flags : [],
      anomalyVerdict: sellerData.anomalyData ? sellerData.anomalyData.verdict : null,
      totalFlags:     sellerData.anomalyData ? sellerData.anomalyData.totalFlags : 0,
      // Price data
      currentPrice:   sellerData.currentPrice || null,
      priceRaw:       sellerData.priceRaw || null,
      priceStatus:    sellerData.priceAnalysis ? sellerData.priceAnalysis.priceStatus : null,
      priceFlags:     sellerData.priceAnalysis ? sellerData.priceAnalysis.flags : [],
      sparklineData:  sellerData.priceAnalysis ? sellerData.priceAnalysis.sparklineData : [],
      allTimeHigh:    sellerData.priceAnalysis ? sellerData.priceAnalysis.allTimeHigh : null,
      allTimeLow:     sellerData.priceAnalysis ? sellerData.priceAnalysis.allTimeLow : null,
    };
    db.collection('users').doc(uid)
      .collection('savedSellers').doc(sellerData.sellerId)
      .set(docData, { merge: true })
      .then(function(){ callback(null); })
      .catch(function(err){ callback(err.message); });
  } catch(e) {
    callback(e.message);
  }
}

function handleRemoveSeller(sellerId, sendResponse) {
  chrome.storage.local.get(['tl_user','tl_saved_sellers'], function(r) {
    var saved = (r.tl_saved_sellers||[]).filter(function(s){ return s.sellerId !== sellerId; });
    chrome.storage.local.set({ tl_saved_sellers: saved }, function(){
      // Also delete from Firestore
      if (r.tl_user && typeof firebase !== 'undefined' && firebase.firestore) {
        firebase.firestore()
          .collection('users').doc(r.tl_user.uid)
          .collection('savedSellers').doc(sellerId)
          .delete().catch(function(e){ console.error('[TrustLens] Firestore delete failed:', e); });
      }
      sendResponse({ success:true });
    });
  });
}

function handleGetSaved(sendResponse) {
  chrome.storage.local.get('tl_saved_sellers', function(r){ sendResponse({ sellers: r.tl_saved_sellers||[] }); });
}

// ─── OFFER LISTING FETCH (Amazon multi-seller) ───────────────────────────────
function handleFetchOfferListing(asin, marketplace, sendResponse) {
  var url = 'https://' + marketplace + '/gp/offer-listing/' + asin + '/?condition=new';
  fetch(url, {
    credentials: 'include',
    headers: { 'Accept':'text/html', 'Accept-Language':'en-US,en;q=0.9' }
  }).then(function(resp) {
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    return resp.text();
  }).then(function(html) {
    var offerData = parseOfferListingFromString(html);
    sendResponse({ offerData: offerData });
  }).catch(function(err) {
    console.error('[TrustLens] Offer listing fetch error:', err);
    sendResponse({ offerData: { sellers:[], marketAvg:null, numericPrices:[] } });
  });
}

function parseOfferListingFromString(html) {
  var sellers = [];
  var priceRegex = /class="[^"]*olpOfferPrice[^"]*"[^>]*>\s*([\d.,₹$£€\s]+)/gi;
  var nameRegex = /class="[^"]*olpSellerName[^"]*"[^>]*>[\s\S]*?<a[^>]*>(.*?)<\/a>/gi;
  var fbaRegex = /fulfilled by amazon/gi;
  var prices = [], names = [], fbaFlags = [];
  var pm; while ((pm = priceRegex.exec(html)) !== null) prices.push(pm[1].trim());
  var nm; while ((nm = nameRegex.exec(html)) !== null) names.push(nm[1].replace(/<[^>]+>/g,'').trim());
  var numericPrices = prices.map(function(p){ return parseFloat(p.replace(/[^0-9.]/g,'')); }).filter(Boolean);
  var marketAvg = numericPrices.length > 0
    ? numericPrices.reduce(function(a,b){return a+b;},0) / numericPrices.length
    : null;
  var maxSellers = Math.min(names.length, 5);
  for (var i = 0; i < maxSellers; i++) {
    var price = parseFloat((prices[i]||'').replace(/[^0-9.]/g,'')) || null;
    sellers.push({
      name: names[i] || 'Seller ' + (i+1),
      price: prices[i] || null,
      numericPrice: price,
      fba: false
    });
  }
  return { sellers: sellers, marketAvg: marketAvg, numericPrices: numericPrices };
}

// ─── CROSS-PLATFORM LOOKUP ────────────────────────────────────────────────────
function handleCrossPlatformLookup(sellerName, currentMarketplace, sendResponse) {
  var cacheKey = 'tl_xplat_' + sellerName.toLowerCase().replace(/\s+/g,'_').substring(0,40);

  chrome.storage.local.get(cacheKey, function(r) {
    var cached = r[cacheKey];
    if (cached && cached.timestamp && (Date.now()-cached.timestamp) < 172800000) {
      sendResponse({ results: cached.results });
      return;
    }

    var platforms = ['flipkart','amazon','myntra','ebay','walmart','aliexpress'].filter(function(p){
      return p !== currentMarketplace;
    }).slice(0,3);

    var results = [];
    var pending = platforms.length;
    if (pending === 0) { sendResponse({ results: [] }); return; }

    platforms.forEach(function(platform) {
      var platformDomain = {
        amazon:'amazon.com OR amazon.in', flipkart:'flipkart.com',
        myntra:'myntra.com', ebay:'ebay.com', walmart:'walmart.com', aliexpress:'aliexpress.com'
      }[platform] || (platform + '.com');

      var query = encodeURIComponent('"' + sellerName + '" site:' + platformDomain + ' reviews');
      var googleUrl = 'https://www.google.com/search?q=' + query + '&num=3&hl=en';

      fetch(googleUrl, {
        headers: {
          'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
          'Accept':'text/html,application/xhtml+xml',
          'Accept-Language':'en-US,en;q=0.9'
        }
      }).then(function(resp){ return resp.text(); })
      .then(function(html) {
        var snippetResult = parseGoogleSnippets(html, sellerName, platform);
        if (snippetResult) results.push(snippetResult);
      }).catch(function(){
      }).finally(function() {
        pending--;
        if (pending === 0) {
          var save = {};
          save[cacheKey] = { results:results, timestamp:Date.now() };
          chrome.storage.local.set(save);
          sendResponse({ results: results });
        }
      });
    });
  });
}

function parseGoogleSnippets(html, sellerName, platform) {
  var textContent = html.replace(/<script[\s\S]*?<\/script>/gi,'')
                        .replace(/<style[\s\S]*?<\/style>/gi,'')
                        .replace(/<[^>]+>/g,' ')
                        .replace(/\s+/g,' ');

  var sellerNameLower = sellerName.toLowerCase();
  var textLower = textContent.toLowerCase();
  var sellerIdx = textLower.indexOf(sellerNameLower.split(' ')[0]);
  if (sellerIdx === -1) return null;

  var snippet = textContent.substring(Math.max(0, sellerIdx-50), sellerIdx+300).trim();

  var negativeWords = ['scam','fake','fraud','terrible','awful','bad','worst','cheat','cheater','not genuine','counterfeit','do not buy','avoid'];
  var positiveWords = ['trusted','reliable','genuine','authentic','excellent','great','fast','good seller','highly recommend'];

  var negHits = negativeWords.filter(function(w){ return snippet.toLowerCase().includes(w); }).length;
  var posHits = positiveWords.filter(function(w){ return snippet.toLowerCase().includes(w); }).length;

  var sentiment = negHits > 0 ? 'NEGATIVE' : posHits > 0 ? 'POSITIVE' : 'NEUTRAL';

  var ratingMatch = snippet.match(/(\d+\.?\d*)\s*(?:out of\s*5|\/5|stars?)/i);

  return {
    platform: platform.charAt(0).toUpperCase() + platform.slice(1),
    sentiment: sentiment,
    snippet: snippet.substring(0,150),
    rating: ratingMatch ? parseFloat(ratingMatch[1]) : null,
    found: true
  };
}

// ─── AI SENTIMENT ANALYSIS ────────────────────────────────────────────────────
var SENTIMENT_PROMPT_TEMPLATE = function(reviews) {
  var reviewTexts = reviews.map(function(rev, i) {
    return (i+1) + '. [' + (rev.rating ? rev.rating + '\u2605' : '?\u2605') + '] ' + rev.text;
  }).join('\n');
  return 'Analyze these product reviews for fake review detection.\n\nCheck for:\n1. Sentiment-rating mismatch\n2. Inauthentic promotional language\n3. Templated/robotic phrasing\n\nReviews:\n' + reviewTexts + '\n\nRespond ONLY with valid JSON:\n{"mismatchDetected":false,"inauthenticSignals":["signal1"],"authenticityVerdict":"AUTHENTIC","sentimentVerdict":"one sentence for user","confidenceScore":85}';
};

function handleSentimentAnalysis(reviews, sellerId, sendResponse) {
  if (!reviews || reviews.length < 2) { sendResponse({ success:false, reason:'insufficient_reviews' }); return; }
  var cacheKey = 'tl_sentiment_' + sellerId;
  chrome.storage.local.get([cacheKey,'tl_groq_key','tl_gemini_key','tl_grok_key'], function(r) {
    var cached = r[cacheKey];
    if (cached && cached.timestamp && (Date.now()-cached.timestamp) < 86400000) {
      sendResponse(Object.assign({ success:true, fromCache:true }, cached.result));
      return;
    }
    var prompt = SENTIMENT_PROMPT_TEMPLATE(reviews);
    callAIWithFallback(r.tl_groq_key, r.tl_gemini_key, r.tl_grok_key, prompt, function(result) {
      if (result.success) {
        var save = {}; save[cacheKey] = { result:result, timestamp:Date.now() };
        chrome.storage.local.set(save);
      }
      sendResponse(result);
    });
  });
}

function handleReturnAnalysis(prompt, sellerId, sendResponse) {
  var cacheKey = 'tl_return_' + sellerId;
  chrome.storage.local.get([cacheKey,'tl_groq_key','tl_gemini_key','tl_grok_key'], function(r) {
    var cached = r[cacheKey];
    if (cached && cached.timestamp && (Date.now()-cached.timestamp) < 86400000) {
      sendResponse(Object.assign({ success:true, fromCache:true }, cached.result));
      return;
    }
    callAIWithFallback(r.tl_groq_key, r.tl_gemini_key, r.tl_grok_key, prompt, function(result) {
      if (result.success) {
        var save = {}; save[cacheKey] = { result:result, timestamp:Date.now() };
        chrome.storage.local.set(save);
      }
      sendResponse(result);
    });
  });
}

function callAIWithFallback(groqKey, geminiKey, grokKey, prompt, callback) {
  if (groqKey) {
    callGroq(groqKey, prompt, function(result) {
      if (result.success) callback(result);
      else if (geminiKey) callGemini(geminiKey, prompt, function(r2) { callback(r2); });
      else if (grokKey) callXaiGrok(grokKey, prompt, function(r2) { callback(r2); });
      else callback(result);
    });
  } else if (geminiKey) {
    callGemini(geminiKey, prompt, function(result) {
      if (result.success) callback(result);
      else if (grokKey) callXaiGrok(grokKey, prompt, function(r2) { callback(r2); });
      else callback(result);
    });
  } else if (grokKey) {
    callXaiGrok(grokKey, prompt, callback);
  } else {
    callback({ success:false, reason:'no_api_key' });
  }
}

function parseSentimentResponse(text) {
  try {
    var clean = text.replace(/```json|```/gi,'').trim();
    var jsonMatch = clean.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON');
    return Object.assign({ success:true }, JSON.parse(jsonMatch[0]));
  } catch(e) {
    return { success:false, reason:'parse_error' };
  }
}

function callGroq(apiKey, prompt, callback) {
  fetch('https://api.groq.com/openai/v1/chat/completions', {
    method:'POST',
    headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer '+apiKey },
    body:JSON.stringify({
      model:'llama-3.3-70b-versatile', max_tokens:500, temperature:0.1,
      messages:[
        { role:'system', content:'You are a fake review detection expert. Always respond with valid JSON only.' },
        { role:'user', content:prompt }
      ]
    })
  }).then(function(r){ return r.json(); })
  .then(function(data) {
    if (data.choices&&data.choices[0]&&data.choices[0].message) callback(parseSentimentResponse(data.choices[0].message.content));
    else callback({ success:false, reason:'groq_error', detail:data.error&&data.error.message });
  }).catch(function(){ callback({ success:false, reason:'groq_network' }); });
}

function callGemini(apiKey, prompt, callback) {
  fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key='+apiKey, {
    method:'POST',
    headers:{ 'Content-Type':'application/json' },
    body:JSON.stringify({
      contents:[{ parts:[{ text:'You are a fake review detection expert. Respond only JSON.\n\n'+prompt }] }],
      generationConfig:{ maxOutputTokens:500, temperature:0.1 }
    })
  }).then(function(r){ return r.json(); })
  .then(function(data) {
    if (data.candidates&&data.candidates[0]&&data.candidates[0].content&&data.candidates[0].content.parts[0])
      callback(parseSentimentResponse(data.candidates[0].content.parts[0].text));
    else callback({ success:false, reason:'gemini_error' });
  }).catch(function(){ callback({ success:false, reason:'gemini_network' }); });
}

function callXaiGrok(apiKey, prompt, callback) {
  fetch('https://api.x.ai/v1/chat/completions', {
    method:'POST',
    headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer '+apiKey },
    body:JSON.stringify({
      model:'grok-beta', max_tokens:500, temperature:0.1,
      messages:[
        { role:'system', content:'You are a fake review detection expert. Respond only JSON.' },
        { role:'user', content:prompt }
      ]
    })
  }).then(function(r){ return r.json(); })
  .then(function(data) {
    if (data.choices&&data.choices[0]&&data.choices[0].message) callback(parseSentimentResponse(data.choices[0].message.content));
    else callback({ success:false, reason:'grok_error' });
  }).catch(function(){ callback({ success:false, reason:'grok_network' }); });
}

function handleCompareWithSaved(savedSellerId, activeTab, sendResponse) {
  chrome.storage.local.get('tl_saved_sellers', function(r) {
    var saved = r.tl_saved_sellers||[];
    var seller = saved.find(function(s){ return s.sellerId===savedSellerId; });
    if (seller&&activeTab) chrome.tabs.sendMessage(activeTab.id, { action:'COMPARE_WITH_SAVED', savedSeller:seller });
    sendResponse({ success:!!seller });
  });
}
