'use strict';

// ─── STATE ────────────────────────────────────────────────────────────────────
var currentSellerData = null, currentScoreResult = null, currentSellerId = null;
var currentPriceAnalysis = null, savedSellers = [];

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  chrome.runtime.sendMessage({ action:'GET_USER' }, function(response) {
    if (chrome.runtime.lastError) return;
    if (response && response.user) showMainView(response.user);
    else showLoginView();
  });
  checkAPIKeys();
  setupStaticListeners();
});

function checkAPIKeys() {
  chrome.storage.local.get(['tl_groq_key','tl_gemini_key','tl_grok_key'], function(r) {
    var hasKey = !!(r.tl_groq_key || r.tl_gemini_key || r.tl_grok_key);
    var apiBtn = document.getElementById('api-config-btn');
    if (apiBtn) apiBtn.style.display = hasKey ? 'none' : 'block';
  });
}

function setupStaticListeners() {
  var googleBtn = document.getElementById('google-btn');
  if (googleBtn) googleBtn.addEventListener('click', triggerGoogleLogin);

  var logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', function() {
    firebase.auth().signOut().catch(function(){});
    chrome.runtime.sendMessage({ action:'LOGOUT' }, function(){ showLoginView(); });
  });

  var optionsBtn = document.getElementById('options-btn');
  if (optionsBtn) optionsBtn.addEventListener('click', function(){ chrome.runtime.openOptionsPage(); });

  var optionsIconBtn = document.getElementById('options-icon-btn');
  if (optionsIconBtn) optionsIconBtn.addEventListener('click', function(){ chrome.runtime.openOptionsPage(); });

  var apiBtn = document.getElementById('api-config-btn');
  if (apiBtn) apiBtn.addEventListener('click', function(){ chrome.runtime.openOptionsPage(); });

  var saveBtn = document.getElementById('save-btn');
  if (saveBtn) saveBtn.addEventListener('click', handleSaveClick);

  var dashBtn = document.getElementById('dashboard-btn');
  if (dashBtn) dashBtn.addEventListener('click', function() {
    chrome.runtime.sendMessage({ action:'OPEN_TAB', url:'https://trustlens-dashboard.vercel.app?seller='+(currentSellerId||'') });
  });

  var compareAllBtn = document.getElementById('compare-all-btn');
  if (compareAllBtn) compareAllBtn.addEventListener('click', function() {
    var ids = savedSellers.map(function(s){ return s.sellerId; }).join(',');
    chrome.runtime.sendMessage({ action:'OPEN_TAB', url:'https://trustlens-dashboard.vercel.app/compare?sellers='+ids });
  });

  var savedList = document.getElementById('saved-list');
  if (savedList) savedList.addEventListener('click', function(e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var action = btn.dataset.action, sellerId = btn.dataset.sellerId;
    if (action === 'remove') {
      chrome.runtime.sendMessage({ action:'REMOVE_SELLER', sellerId:sellerId }, function(){ loadSavedSellers(); });
    }
    if (action === 'compare') {
      var saved = savedSellers.find(function(s){ return s.sellerId===sellerId; });
      if (!saved || !currentScoreResult) { alert('Navigate to a seller product page first to compare.'); return; }
      showComparisonModal(saved);
    }
  });
}

// ─── GOOGLE LOGIN ─────────────────────────────────────────────────────────────
function triggerGoogleLogin(callback) {
  var provider = new firebase.auth.GoogleAuthProvider();
  firebase.auth().signInWithPopup(provider).then(function(result) {
    var user = result.user;
    var userData = { uid:user.uid, name:user.displayName, email:user.email, photo:user.photoURL };
    chrome.runtime.sendMessage({ action:'SET_USER', user:userData }, function() {
      showMainView(userData);
      if (typeof callback === 'function') callback(userData);
    });
  }).catch(function(err) {
    console.error('[TrustLens] Login error:', err);
    if (err.code !== 'auth/popup-closed-by-user') alert('Login failed: ' + err.message);
  });
}

// ─── SAVE BUTTON (opens Google Sign-In if not logged in) ─────────────────────
function handleSaveClick() {
  var btn = document.getElementById('save-btn');
  chrome.runtime.sendMessage({ action:'GET_USER' }, function(response) {
    if (!response || !response.user) {
      btn.textContent = '🔒 Signing in...';
      btn.disabled = true;
      triggerGoogleLogin(function(user) {
        if (user) doSave(btn);
        else { btn.textContent = '⭐ Save for Comparison'; btn.disabled = false; }
      });
      return;
    }
    doSave(btn);
  });
}

function doSave(btn) {
  if (!currentScoreResult || !currentSellerId) return;
  btn.disabled = true; btn.textContent = 'Saving...';
  chrome.runtime.sendMessage({
    action:'SAVE_SELLER',
    sellerData:{
      sellerId:currentSellerId, name:(currentSellerData && currentSellerData.sellerName) || 'Unknown',
      scoreResult:currentScoreResult, anomalyData:currentScoreResult.anomalyReport,
      priceAnalysis:currentPriceAnalysis, savedAt:Date.now(),
      marketplace:(currentSellerData && currentSellerData.marketplace) || 'unknown',
      marketplaceIcon:'🛒', url:'',
      productName:(currentSellerData && currentSellerData.productName) || null,
      currentPrice:(currentSellerData && currentSellerData.currentPrice) || null
    }
  }, function(response) {
    if (!response) { btn.disabled=false; btn.textContent='⭐ Save for Comparison'; return; }
    if (response.success) {
      btn.textContent='✅ Saved!'; btn.style.background='#22c55e';
      setTimeout(function(){ btn.disabled=true; btn.textContent='✅ Already Saved'; btn.style.background=''; }, 2000);
      loadSavedSellers();
    } else if (response.error === 'ALREADY_SAVED') {
      btn.textContent='✅ Already Saved'; btn.disabled=true;
    } else if (response.error === 'LIMIT_REACHED') {
      btn.textContent='❌ Limit: 10 max'; btn.disabled=false;
      setTimeout(function(){ btn.textContent='⭐ Save for Comparison'; }, 3000);
    }
  });
}

// ─── VIEW SWITCHERS ──────────────────────────────────────────────────────────
function showLoginView() {
  document.getElementById('login-view').style.display = '';
  document.getElementById('main-view').style.display = 'none';
}

function showMainView(user) {
  document.getElementById('login-view').style.display = 'none';
  document.getElementById('main-view').style.display = '';
  document.getElementById('user-name').textContent = user.displayName || user.name || user.email;
  var avatar = document.getElementById('user-avatar');
  if (user.photoURL || user.photo) avatar.src = user.photoURL || user.photo;
  loadCurrentSeller();
  loadSavedSellers();
}

// ─── LOAD CURRENT SELLER ──────────────────────────────────────────────────────
function loadCurrentSeller() {
  chrome.tabs.query({ active:true, currentWindow:true }, function(tabs) {
    if (chrome.runtime.lastError || !tabs || !tabs[0]) return;
    var tab = tabs[0];
    var hostname = '';
    try { hostname = new URL(tab.url||'').hostname.replace('www.',''); } catch(e){}

    var SUPPORTED_DOMAINS = [
      'amazon.in','amazon.com','amazon.co.uk','amazon.de','amazon.fr','amazon.ca','amazon.com.au',
      'flipkart.com','myntra.com','meesho.com','snapdeal.com','ajio.com','nykaa.com',
      'ebay.com','ebay.co.uk','walmart.com','etsy.com','bestbuy.com','target.com','newegg.com',
      'shopee.com','lazada.com','aliexpress.com','temu.com','shein.com','noon.com','namshi.com',
      'zalando.com','otto.de','cdiscount.com','rakuten.com','jd.com','indiamart.com'
    ];

    chrome.storage.local.get('tl_user_sites', function(r) {
      var userSites = Object.keys(r.tl_user_sites||{});
      var allDomains = SUPPORTED_DOMAINS.concat(userSites);
      var onSite = allDomains.some(function(d){ return hostname.endsWith(d); });

      if (!onSite) {
        document.getElementById('no-seller-view').style.display = '';
        document.getElementById('seller-view').style.display = 'none';
        loadSavedSellers(); return;
      }

      document.getElementById('no-seller-view').style.display = 'none';
      document.getElementById('seller-view').style.display = '';
      document.getElementById('loading-card').style.display = 'flex';
      document.getElementById('seller-card').style.display = 'none';

      chrome.tabs.sendMessage(tab.id, { action:'GET_SELLER_DATA' }, function(response) {
        document.getElementById('loading-card').style.display = 'none';
        document.getElementById('seller-card').style.display = 'block';

        if (chrome.runtime.lastError || !response || !response.scoreResult) {
          document.getElementById('current-seller-name').textContent = 'Navigate to a product page';
          document.getElementById('current-score').textContent = '--';
          document.getElementById('current-score').style.color = '#475569';
          return;
        }

        currentSellerData  = response.sellerData;
        currentScoreResult = response.scoreResult;
        currentSellerId    = response.sellerId;
        currentPriceAnalysis = response.priceAnalysis;

        populateSellerCard(response.scoreResult, response.sellerData, response.priceAnalysis);
        loadSavedSellers();
      });
    });
  });
}

function populateSellerCard(result, raw, priceAnalysis) {
  var rc = result.riskColor;

  document.getElementById('current-seller-name').textContent = (raw && raw.sellerName) || 'This Seller';
  document.getElementById('current-reviews').textContent = result.metrics.reviewsLabel;

  var scoreEl = document.getElementById('current-score');
  scoreEl.textContent = result.finalScore;
  scoreEl.style.color = rc;

  var gradeEl = document.getElementById('current-grade');
  gradeEl.textContent = 'Grade: ' + result.grade;
  gradeEl.style.cssText += ';color:'+rc+';background:'+result.riskBg+';border:1px solid '+rc+'44;';

  var riskEl = document.getElementById('current-risk');
  riskEl.textContent = getRiskEmoji(result.riskLevel) + ' ' + result.riskLevel + ' RISK';
  riskEl.style.cssText += ';color:'+rc+';background:'+result.riskBg+';border:1px solid '+rc+'44;';

  var trendEl = document.getElementById('current-trend');
  trendEl.textContent = result.trendIcon + ' ' + result.trend;
  trendEl.style.cssText += ';color:'+result.trendColor+';background:#1e293b;border:1px solid #334155;';

  document.getElementById('current-verdict').textContent = '"' + result.aiVerdict + '"';

  document.getElementById('metric-delivery').textContent = result.breakdown.delivery.score + '%';
  document.getElementById('metric-rating').textContent = result.metrics.ratingLabel;
  document.getElementById('metric-returns').textContent = result.metrics.returnRateLabel;
  document.getElementById('metric-response').textContent = result.metrics.responseTimeLabel;
  document.getElementById('metric-active').textContent = result.metrics.yearsLabel;
  document.getElementById('metric-stability').textContent = result.stabilityIndex + '/100';

  if (priceAnalysis && priceAnalysis.flags && priceAnalysis.flags.length > 0) {
    var priceAlert = document.getElementById('price-alert');
    priceAlert.style.display = 'block';
    var topFlag = priceAnalysis.flags[0];
    priceAlert.innerHTML = '💰 ' + topFlag.type.replace(/_/g,' ') + ': ' + topFlag.description;
  }

  if (raw && raw.frequentlyReturned) {
    var returnAlert = document.getElementById('return-alert');
    returnAlert.style.display = 'block';
    returnAlert.innerHTML = '🔄 <strong>Frequently Returned Item</strong> — ' + (raw.frequentlyReturnedText || 'High return rate');
  }

  if (raw && raw.currentPrice) {
    var priceRow = document.getElementById('price-row');
    priceRow.style.display = 'block';
    var priceColor = priceAnalysis && priceAnalysis.priceStatus !== 'NORMAL' ? '#f59e0b' : '#22c55e';
    priceRow.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:10px;color:#64748b;">Current Price</span><span style="font-size:16px;font-weight:700;color:'+priceColor+';">' + (raw.priceRaw || raw.currentPrice) + (raw.originalPrice ? ' <span style="font-size:10px;color:#64748b;font-weight:400;text-decoration:line-through;">' + (raw.originalPriceRaw || raw.originalPrice) + '</span>' : '') + '</span></div>' + (priceAnalysis && priceAnalysis.sparklineData && priceAnalysis.sparklineData.length >= 2 ? '<div style="font-size:9px;color:#475569;margin-top:4px;">' + priceAnalysis.sparklineData.length + ' days of price history tracked — open badge for chart</div>' : '');
  }

  var fakeWarn = document.getElementById('fake-warning');
  if (result.anomalyReport && result.anomalyReport.hasSuspiciousPatterns) {
    fakeWarn.style.display = 'block';
    fakeWarn.innerHTML = '<div style="font-size:12px;font-weight:700;color:#f59e0b;margin-bottom:6px;">⚠️ ' + result.anomalyReport.totalFlags + ' Suspicious Pattern(s)</div>' +
      result.anomalyReport.flags.slice(0,3).map(function(f) {
        return '<span style="display:inline-block;padding:2px 8px;background:#f59e0b20;color:#f59e0b;border:1px solid #f59e0b40;border-radius:20px;font-size:10px;margin:2px;">' + f.type.replace(/_/g,' ') + '</span>';
      }).join('');
  } else {
    fakeWarn.style.display = 'none';
  }

  if (result.dataQuality && result.dataQuality.score < 50) {
    var dqEl = document.getElementById('data-quality-note');
    dqEl.style.display = 'block';
    dqEl.textContent = '⚠️ ' + result.dataQuality.score + '% data extracted — score approximate';
  }

  updateSaveButtonState();
}

function getRiskEmoji(level) { return { LOW:'🟢', MODERATE:'🟡', HIGH:'🔴' }[level] || '⚪'; }

// ─── SAVED SELLERS ────────────────────────────────────────────────────────────
function loadSavedSellers() {
  chrome.runtime.sendMessage({ action:'GET_SAVED_SELLERS' }, function(response) {
    if (chrome.runtime.lastError || !response) return;
    savedSellers = response.sellers || [];
    renderSavedSellers();
    updateSaveButtonState();
  });
}

function updateSaveButtonState() {
  var saveBtn = document.getElementById('save-btn');
  if (saveBtn && currentSellerId && savedSellers.some(function(s){ return s.sellerId===currentSellerId; })) {
    saveBtn.textContent = '✅ Already Saved'; saveBtn.disabled = true;
  }
}

function renderSavedSellers() {
  var list = document.getElementById('saved-list');
  var countBadge = document.getElementById('saved-count-badge');
  var compareAllBtn = document.getElementById('compare-all-btn');
  countBadge.textContent = savedSellers.length;
  if (savedSellers.length === 0) {
    list.innerHTML = '<div class="empty-state"><div class="empty-icon">📋</div><div>Save sellers while browsing to compare</div></div>';
    compareAllBtn.style.display = 'none'; return;
  }
  list.innerHTML = savedSellers.map(function(seller) {
    var rc = seller.scoreResult ? seller.scoreResult.riskColor : '#94a3b8';
    var score = seller.scoreResult ? seller.scoreResult.finalScore : '--';
    var grade = seller.scoreResult ? seller.scoreResult.grade : '?';
    var riskLevel = seller.scoreResult ? seller.scoreResult.riskLevel : 'UNKNOWN';
    var hasPriceFlag = seller.priceAnalysis && seller.priceAnalysis.flags && seller.priceAnalysis.flags.length > 0;
    return `<div class="saved-seller-card${hasPriceFlag ? '" style="border-color:#f59e0b44' : ''}">
      <div class="saved-seller-top">
        <div>
          <div class="saved-seller-name">${seller.marketplaceIcon||'🛒'} ${escapeHtml(seller.name)}</div>
          <div class="saved-seller-meta">${seller.marketplace||''} • ${new Date(seller.savedAt).toLocaleDateString()}${hasPriceFlag?' • ⚠️ Price flag':''}</div>
        </div>
        <div style="text-align:right;"><div class="saved-seller-score" style="color:${rc};">${score}</div><div style="font-size:10px;color:${rc};">${grade}</div></div>
      </div>
      <div style="font-size:11px;color:${rc};margin-bottom:8px;">${getRiskEmoji(riskLevel)} ${riskLevel} RISK</div>
      <div class="saved-seller-actions">
        <button class="compare-btn" data-action="compare" data-seller-id="${seller.sellerId}">⚖️ Compare with Current</button>
        <button class="remove-btn" data-action="remove" data-seller-id="${seller.sellerId}">🗑️</button>
      </div>
    </div>`;
  }).join('');
  compareAllBtn.style.display = savedSellers.length >= 2 ? 'block' : 'none';
}

function escapeHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── COMPARISON MODAL ─────────────────────────────────────────────────────────
function showComparisonModal(savedSeller) {
  var modal = document.getElementById('comparison-modal');
  if (!modal || !currentScoreResult || !savedSeller.scoreResult) return;

  var rc1 = currentScoreResult.riskColor, rc2 = savedSeller.scoreResult.riskColor;
  var categories = Object.keys(currentScoreResult.breakdown);
  var adv1=[], adv2=[];
  categories.forEach(function(cat) {
    var s1=currentScoreResult.breakdown[cat].score, s2=savedSeller.scoreResult.breakdown[cat].score, label=currentScoreResult.breakdown[cat].label;
    if (s1>s2+5) adv1.push(label); else if (s2>s1+5) adv2.push(label);
  });
  var winner = currentScoreResult.finalScore > savedSeller.scoreResult.finalScore ? 1 : currentScoreResult.finalScore < savedSeller.scoreResult.finalScore ? 2 : 'tie';
  var winnerName = winner===1 ? ((currentSellerData&&currentSellerData.sellerName)||'Current') : savedSeller.name;
  var winnerAdv = winner===1 ? adv1 : adv2;
  var winnerColor = winner===1 ? rc1 : winner===2 ? rc2 : '#6366f1';
  var rec = winner==='tie' ? 'Both sellers are equivalent.' : winnerName+' is safer — '+(Math.abs(currentScoreResult.finalScore-savedSeller.scoreResult.finalScore))+' pts higher'+(winnerAdv.length>0?', better '+winnerAdv.slice(0,2).join(' & '):'');

  modal.innerHTML = `
    <div class="modal-header"><span class="modal-title">⚖️ Comparison</span><button class="modal-close" id="close-modal">✕</button></div>
    <div class="comparison-grid">
      <div><div class="comp-seller-name">${escapeHtml((currentSellerData&&currentSellerData.sellerName)||'Current')}</div><div class="comp-score" style="color:${rc1};">${currentScoreResult.finalScore}</div><div style="font-size:11px;color:${rc1};">${getRiskEmoji(currentScoreResult.riskLevel)} ${currentScoreResult.riskLevel}</div></div>
      <div class="comp-vs">vs</div>
      <div><div class="comp-seller-name">${escapeHtml(savedSeller.name)}</div><div class="comp-score" style="color:${rc2};">${savedSeller.scoreResult.finalScore}</div><div style="font-size:11px;color:${rc2};">${getRiskEmoji(savedSeller.scoreResult.riskLevel)} ${savedSeller.scoreResult.riskLevel}</div></div>
    </div>
    ${categories.map(function(cat) {
      var s1=currentScoreResult.breakdown[cat].score, s2=savedSeller.scoreResult.breakdown[cat].score, label=currentScoreResult.breakdown[cat].label;
      return `<div class="comp-category-row"><div class="comp-category-label">${label}</div>
        <div class="comp-bars"><span style="color:${rc1};font-weight:700;width:26px;">${s1}</span>
        <div class="comp-bar-left"><div class="comp-bar-fill" style="width:${s1}%;background:${s1>=s2?rc1:'#475569'};"></div></div>
        <div class="comp-bar-right"><div class="comp-bar-fill" style="width:${s2}%;background:${s2>=s1?rc2:'#475569'};"></div></div>
        <span style="color:${rc2};font-weight:700;width:26px;text-align:right;">${s2}</span></div></div>`;
    }).join('')}
    <div class="winner-banner" style="background:${winnerColor}15;border:1px solid ${winnerColor}30;">
      <div class="winner-title">🏆 ${winner==='tie'?"It's a tie!":winnerName+' is safer'}</div>
      <div class="winner-detail">${rec}</div>
    </div>
    <button class="dashboard-compare-btn" id="dash-compare-btn">📊 Full Dashboard Comparison</button>`;

  modal.style.display = 'block';
  document.getElementById('close-modal').addEventListener('click', function(){ modal.style.display='none'; });
  document.getElementById('dash-compare-btn').addEventListener('click', function() {
    chrome.runtime.sendMessage({ action:'OPEN_TAB', url:'https://trustlens-dashboard.vercel.app/compare?s1='+currentSellerId+'&s2='+savedSeller.sellerId });
  });
}
