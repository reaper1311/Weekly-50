
// Basic app logic. It tries to fetch headlines and ticker prices. If no API key is provided,
// it uses sample data. It supports Notification subscription (browser permissions).
const amountInput = document.getElementById('amount');
const tickersInput = document.getElementById('tickers');
const getDataBtn = document.getElementById('getData');
const loadingDiv = document.getElementById('loading');
const headlinesList = document.getElementById('headlines');
const tickersDiv = document.getElementById('tickersData');
const allocationDiv = document.getElementById('allocation');
const subscribeBtn = document.getElementById('subscribeBtn');
const simulateBtn = document.getElementById('simulateBtn');

async function fetchMarketSnapshot() {
  loadingDiv.textContent = 'Fetching...';
  headlinesList.innerHTML = '';
  tickersDiv.innerHTML = '';
  try {
    let headlines = [];
    if (CONFIG.PROVIDER === 'finnhub' && CONFIG.FINNHUB_API_KEY) {
      // example: fetch top news from Finnhub (may require paid plan)
      const res = await fetch(`https://finnhub.io/api/v1/news?category=general&token=${CONFIG.FINNHUB_API_KEY}`);
      const json = await res.json();
      headlines = json.slice(0,5).map(n=> ({title:n.headline, url:n.url}));
    } else {
      headlines = sampleData().headlines;
    }

    for (const h of headlines) {
      const li = document.createElement('li');
      li.innerHTML = h.url ? `<a href="${h.url}" target="_blank" rel="noreferrer">${escapeHtml(h.title)}</a>` : escapeHtml(h.title);
      headlinesList.appendChild(li);
    }

    const tickers = tickersInput.value.split(',').map(t=>t.trim()).filter(Boolean);
    // fetch prices (sample mode only)
    let prices = {};
    if (CONFIG.PROVIDER === 'finnhub' && CONFIG.FINNHUB_API_KEY) {
      for (const t of tickers) {
        try {
          const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${t}&token=${CONFIG.FINNHUB_API_KEY}`);
          const j = await r.json();
          prices[t] = {c:j.c, h:j.h, l:j.l};
        } catch(e) { prices[t] = null; }
      }
    } else {
      prices = sampleData().tickers;
    }

    for (const t of tickers) {
      const p = prices[t] || prices.default;
      const d = document.createElement('div');
      d.innerHTML = `<strong>${t}</strong> — price: ${p ? p.c : 'n/a'} (h:${p?h(p.h):'n/a'} l:${p?p.l:'n/a'})`;
      tickersDiv.appendChild(d);
    }

    suggestAllocation(tickers, prices);
    loadingDiv.textContent = 'Snapshot updated';
  } catch (e) {
    loadingDiv.textContent = 'Error fetching data (see console)';
    console.error(e);
  }
}

function h(v){ return v; }
function escapeHtml(s){ return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function suggestAllocation(tickers, prices) {
  const amt = Number(amountInput.value) || 50;
  // Simple rule: allocate equally among selected tickers. If price available, compute shares (fractional allowed).
  const n = tickers.length || 1;
  const per = +(amt / n).toFixed(2);
  const parts = tickers.map(t => {
    const p = (prices[t] && prices[t].c) ? prices[t].c : null;
    const shares = p ? +(per / p).toFixed(6) : 'N/A';
    return {ticker: t, dollars: per, estPrice: p || 'N/A', estShares: shares};
  });
  allocationDiv.innerHTML = parts.map(p => `<div>${p.ticker}: $${p.dollars} → est. shares ${p.estShares} @ ${p.estPrice}</div>`).join('');
}

function sampleData() {
  return {
    headlines: [
      {title: 'Markets open higher as tech leads gains', url: ''},
      {title: 'Economic calendar: jobs data expected Wednesday', url: ''},
      {title: 'Earnings this week: Large-cap companies report', url: ''}
    ],
    tickers: {
      'SPY': {c:450.12,h:452.3,l:447.5},
      'QQQ': {c:360.55,h:362.1,l:359.0},
      'AAPL': {c:190.22,h:191.5,l:188.7},
      'default': {c:100,h:101,l:99}
    }
  };
}

getDataBtn.addEventListener('click', fetchMarketSnapshot);

// Notifications
subscribeBtn.addEventListener('click', async () => {
  if (!('Notification' in window)) { alert('Notifications not supported in this browser.'); return; }
  const perm = await Notification.requestPermission();
  if (perm === 'granted') {
    alert('Notifications allowed. To receive push when app is closed you need to set up a push server (see README).');
  } else {
    alert('Notification permission: ' + perm);
  }
});

simulateBtn.addEventListener('click', () => {
  // simulate Monday morning notification using current snapshot
  const titles = Array.from(headlinesList.querySelectorAll('li')).map(li => li.textContent || li.innerText);
  const message = titles.length ? titles.slice(0,3).join(' • ') : 'Weekly snapshot ready. Click app to review.';
  if (Notification.permission === 'granted') {
    new Notification('Weekly $50 Investor — Monday snapshot', { body: message });
  } else {
    alert('No notification permission. Click "Enable notifications" first.');
  }
});

// register service worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/service-worker.js').then(()=>console.log('SW registered'));
}

// helper
function init() {
  // initial snapshot
  fetchMarketSnapshot();
}
init();
