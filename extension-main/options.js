'use strict';

var ALL_SITES = {
  "amazon.in":     { name:"Amazon India",    icon:"🛒" },
  "amazon.com":    { name:"Amazon US",        icon:"🛒" },
  "amazon.co.uk":  { name:"Amazon UK",        icon:"🛒" },
  "amazon.de":     { name:"Amazon Germany",   icon:"🛒" },
  "amazon.fr":     { name:"Amazon France",    icon:"🛒" },
  "amazon.ca":     { name:"Amazon Canada",    icon:"🛒" },
  "amazon.com.au": { name:"Amazon Australia", icon:"🛒" },
  "flipkart.com":  { name:"Flipkart",         icon:"🛍️" },
  "myntra.com":    { name:"Myntra",           icon:"👗" },
  "meesho.com":    { name:"Meesho",           icon:"🏪" },
  "snapdeal.com":  { name:"Snapdeal",         icon:"🎯" },
  "ajio.com":      { name:"Ajio",             icon:"👔" },
  "nykaa.com":     { name:"Nykaa",            icon:"💄" },
  "ebay.com":      { name:"eBay US",          icon:"🔨" },
  "ebay.co.uk":    { name:"eBay UK",          icon:"🔨" },
  "walmart.com":   { name:"Walmart",          icon:"🏬" },
  "etsy.com":      { name:"Etsy",             icon:"🎨" },
  "bestbuy.com":   { name:"Best Buy",         type:"bestbuy", icon:"💻" },
  "target.com":    { name:"Target",           icon:"🎯" },
  "newegg.com":    { name:"Newegg",           icon:"🖥️" },
  "shopee.com":    { name:"Shopee",           icon:"🛒" },
  "lazada.com":    { name:"Lazada",           icon:"📦" },
  "aliexpress.com":{ name:"AliExpress",       icon:"🌐" },
  "temu.com":      { name:"Temu",             icon:"🎁" },
  "shein.com":     { name:"Shein",            icon:"👗" },
  "noon.com":      { name:"Noon",             icon:"☀️" },
  "namshi.com":    { name:"Namshi",           icon:"👠" },
  "zalando.com":   { name:"Zalando",          icon:"👟" },
  "otto.de":       { name:"Otto",             icon:"🏪" },
  "cdiscount.com": { name:"Cdiscount",        icon:"💰" },
  "rakuten.com":   { name:"Rakuten",          icon:"🛍️" },
  "jd.com":        { name:"JD.com",           icon:"🏪" },
  "indiamart.com": { name:"IndiaMart",        icon:"🏭" }
};

document.addEventListener('DOMContentLoaded', function() {
  loadKeysUI();
  renderSitesList();
  renderUserSites();
  setupKeyListeners();
  setupSiteListeners();
  setupDataListeners();
});

// ─── KEYS UI ─────────────────────────────────────────────────────────────────
function loadKeysUI() {
  chrome.storage.local.get(['tl_groq_key','tl_gemini_key','tl_grok_key'], function(r) {
    setKeyStatus('groq', r.tl_groq_key);
    setKeyStatus('gemini', r.tl_gemini_key);
    setKeyStatus('grok', r.tl_grok_key);
    if (r.tl_groq_key) document.getElementById('groq-key').value = r.tl_groq_key;
    if (r.tl_gemini_key) document.getElementById('gemini-key').value = r.tl_gemini_key;
    if (r.tl_grok_key) document.getElementById('grok-key').value = r.tl_grok_key;
    updatePriorityFlow(!!r.tl_groq_key, !!r.tl_gemini_key, !!r.tl_grok_key);
  });
}

function setKeyStatus(provider, keyValue) {
  var statusEl = document.getElementById(provider + '-status');
  var clearBtn = document.getElementById(provider + '-clear');
  if (keyValue) {
    statusEl.textContent = '✅ Active';
    statusEl.className = 'status-indicator status-active';
    if (clearBtn) clearBtn.style.display = '';
  } else {
    statusEl.textContent = 'Not configured';
    statusEl.className = 'status-indicator status-inactive';
    if (clearBtn) clearBtn.style.display = 'none';
  }
}

function updatePriorityFlow(hasGroq, hasGemini, hasGrok) {
  var flow = document.getElementById('priority-flow');
  var anyActive = hasGroq || hasGemini || hasGrok;
  flow.style.display = anyActive ? 'flex' : 'none';
  document.getElementById('pf-groq').style.display = hasGroq ? '' : 'none';
  document.getElementById('pf-arrow1').style.display = (hasGroq && (hasGemini || hasGrok)) ? '' : 'none';
  document.getElementById('pf-gemini').style.display = hasGemini ? '' : 'none';
  document.getElementById('pf-arrow2').style.display = (hasGemini && hasGrok) ? '' : 'none';
  document.getElementById('pf-grok').style.display = hasGrok ? '' : 'none';
}

function setupKeyListeners() {
  ['groq','gemini','grok'].forEach(function(provider) {
    var storageKey = 'tl_' + provider + '_key';

    document.getElementById(provider + '-show').addEventListener('click', function() {
      var input = document.getElementById(provider + '-key');
      input.type = input.type === 'password' ? 'text' : 'password';
      this.textContent = input.type === 'password' ? '👁' : '🙈';
    });

    document.getElementById(provider + '-save').addEventListener('click', function() {
      var val = document.getElementById(provider + '-key').value.trim();
      if (!val) { alert('Please enter an API key.'); return; }
      var save = {}; save[storageKey] = val;
      chrome.storage.local.set(save, function() {
        setKeyStatus(provider, val);
        var successEl = document.getElementById(provider + '-success');
        successEl.style.display = 'block';
        setTimeout(function(){ successEl.style.display='none'; }, 3000);
        chrome.storage.local.get(['tl_groq_key','tl_gemini_key','tl_grok_key'], function(r) {
          updatePriorityFlow(!!r.tl_groq_key, !!r.tl_gemini_key, !!r.tl_grok_key);
        });
      });
    });

    document.getElementById(provider + '-clear').addEventListener('click', function() {
      if (!confirm('Remove ' + provider + ' API key?')) return;
      chrome.storage.local.remove(storageKey, function() {
        document.getElementById(provider + '-key').value = '';
        setKeyStatus(provider, null);
        chrome.storage.local.get(['tl_groq_key','tl_gemini_key','tl_grok_key'], function(r) {
          updatePriorityFlow(!!r.tl_groq_key, !!r.tl_gemini_key, !!r.tl_grok_key);
        });
      });
    });
  });
}

// ─── SITES LIST ───────────────────────────────────────────────────────────────
function renderSitesList() {
  chrome.storage.local.get('tl_enabled_sites', function(r) {
    var enabledSites = r.tl_enabled_sites || {};
    var list = document.getElementById('sites-list');
    list.innerHTML = Object.keys(ALL_SITES).map(function(domain) {
      var site = ALL_SITES[domain];
      var enabled = enabledSites[domain] !== false;
      return `<div class="site-item">
        <div><div class="site-name">${site.icon} ${site.name}</div><div class="site-domain">${domain}</div></div>
        <label class="toggle">
          <input type="checkbox" data-domain="${domain}" ${enabled?'checked':''}>
          <span class="toggle-slider"></span>
        </label>
      </div>`;
    }).join('');
  });
}

function setupSiteListeners() {
  document.getElementById('sites-list').addEventListener('change', function(e) {
    if (e.target.type !== 'checkbox') return;
    var domain = e.target.dataset.domain;
    var enabled = e.target.checked;
    chrome.runtime.sendMessage({ action:'SET_SITE_ENABLED', domain:domain, enabled:enabled });
  });

  document.getElementById('add-site-btn').addEventListener('click', function() {
    var domain = document.getElementById('new-site-domain').value.trim().replace(/^https?:\/\//,'').replace(/\//g,'');
    var name = document.getElementById('new-site-name').value.trim();
    if (!domain || !name) { alert('Enter both domain and site name.'); return; }
    if (!/^[a-z0-9][a-z0-9\-\.]+[a-z0-9]$/i.test(domain)) { alert('Invalid domain format (e.g. example.com)'); return; }
    chrome.runtime.sendMessage({ action:'ADD_USER_SITE', domain:domain, name:name }, function(r) {
      if (r && r.success) {
        document.getElementById('new-site-domain').value = '';
        document.getElementById('new-site-name').value = '';
        renderUserSites();
      }
    });
  });
}

function renderUserSites() {
  chrome.storage.local.get('tl_user_sites', function(r) {
    var sites = r.tl_user_sites || {};
    var list = document.getElementById('user-sites-list');
    var domains = Object.keys(sites);
    if (domains.length === 0) {
      list.innerHTML = '<div style="font-size:12px;color:#475569;">No custom sites added yet.</div>';
      return;
    }
    list.innerHTML = domains.map(function(domain) {
      return `<div class="user-site-item">
        <div><div class="site-name">🛒 ${escapeHtml(sites[domain].name)}</div><div class="site-domain">${domain}</div></div>
        <button class="btn btn-danger" data-domain="${domain}" data-action="remove-user-site" style="font-size:11px;padding:4px 10px;">Remove</button>
      </div>`;
    }).join('');
    list.addEventListener('click', function(e) {
      var btn = e.target.closest('[data-action="remove-user-site"]');
      if (!btn) return;
      chrome.runtime.sendMessage({ action:'REMOVE_USER_SITE', domain:btn.dataset.domain }, function(){ renderUserSites(); });
    });
  });
}

// ─── DATA MANAGEMENT ─────────────────────────────────────────────────────────
function setupDataListeners() {
  document.getElementById('export-btn').addEventListener('click', function() {
    chrome.storage.local.get('tl_saved_sellers', function(r) {
      var data = r.tl_saved_sellers || [];
      var blob = new Blob([JSON.stringify(data, null, 2)], { type:'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a'); a.href=url;
      a.download='trustlens-saved-sellers-'+new Date().toISOString().slice(0,10)+'.json';
      a.click(); URL.revokeObjectURL(url);
    });
  });

  document.getElementById('clear-history-btn').addEventListener('click', function() {
    if (!confirm('Clear all seller score history? This cannot be undone.')) return;
    chrome.storage.local.get(null, function(all) {
      var keys = Object.keys(all).filter(function(k){ return k.startsWith('tl_history_'); });
      chrome.storage.local.remove(keys, function() { showDataMsg('✅ Score history cleared (' + keys.length + ' entries)'); });
    });
  });

  document.getElementById('clear-price-btn').addEventListener('click', function() {
    if (!confirm('Clear all price history? Sparkline charts will start fresh.')) return;
    chrome.storage.local.get(null, function(all) {
      var keys = Object.keys(all).filter(function(k){ return k.startsWith('tl_price_'); });
      chrome.storage.local.remove(keys, function() { showDataMsg('✅ Price history cleared (' + keys.length + ' products)'); });
    });
  });

  document.getElementById('clear-sellers-btn').addEventListener('click', function() {
    if (!confirm('Remove all saved sellers? This cannot be undone.')) return;
    chrome.storage.local.remove('tl_saved_sellers', function() { showDataMsg('✅ Saved sellers cleared'); });
  });
}

function showDataMsg(msg) {
  var el = document.getElementById('data-msg');
  el.textContent = msg; el.style.display='block';
  setTimeout(function(){ el.style.display='none'; }, 4000);
}

function escapeHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
