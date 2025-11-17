# Weekly $50 Investor — PWA (download)

This is a simple Progressive Web App (PWA) you can download and install locally on supported devices. It helps you gather market headlines and quick ticker snapshots to plan a \$50 investment every Monday market open.

## What is included
- index.html — main app
- app.js — logic (fetches market data or uses sample data)
- style.css — simple styling
- service-worker.js — app shell caching (offline)
- manifest.json — PWA manifest
- config.example.js — where to set your API key
- README.md — this file

## How to install
1. Unzip the package and host the folder on a static HTTPS server (required for Notifications and PWA install). If you don't have HTTPS, you can still open `index.html` directly but some features (service worker / push) won't work.
2. Open the page in a modern browser (Chrome, Edge, Firefox mobile).
3. Use the browser menu **Add to Home screen** (Android/Chrome) to install as an app.

## Market data
- By default the app uses **sample data**. To fetch real-time market data you can sign up for a provider (e.g. Finnhub) and place your key in `config.example.js` and rename it to `config.js`.
- Example config:
```js
const CONFIG = { PROVIDER: 'finnhub', FINNHUB_API_KEY: 'YOUR_KEY' };
```

## Notifications
- Browsers require user permission. Click **Enable notifications** to allow.
- There are two notification modes:
  1. **Local (in-app)** — while the app is open you can simulate Monday notifications (the app will show a notification).
  2. **Push (recommended for real Monday-morning alerts)** — requires a small server to send Web Push messages when the app is closed.

### Example Node.js push server (optional)
This is a simple outline. For production secure your keys and host on HTTPS.

```js
// server.js (example)
// npm install express web-push node-cron
const express = require('express');
const webpush = require('web-push');
const cron = require('node-cron');

const app = express();
app.use(express.json());

// generate VAPID keys: require('web-push').generateVAPIDKeys()
// set these from command line or env
const VAPID_PUBLIC = 'YOUR_PUBLIC_KEY';
const VAPID_PRIVATE = 'YOUR_PRIVATE_KEY';
webpush.setVapidDetails('mailto:you@example.com', VAPID_PUBLIC, VAPID_PRIVATE);

// endpoint to accept subscription from the browser
let subs = [];
app.post('/subscribe', (req,res)=>{
  subs.push(req.body);
  res.sendStatus(201);
});

// send push every Monday at 9:30am ET (example)
cron.schedule('30 9 * * 1', async () => {
  for (const s of subs) {
    try {
      await webpush.sendNotification(s, JSON.stringify({title:'Weekly $50 Investor', body:'Market snapshot available.'}));
    } catch(e){ console.error(e); }
  }
});

app.listen(3000, ()=>console.log('push server running'));
```

## Limitations & notes (important)
- Browser push notifications when the app is closed require a server (push subscription + VAPID).
- iOS has limited PWA/push support — on iOS you may need alternate methods (e.g., email or native app).
- This package is a starter template. If you want, I can:
  - Build a simple Node push server and hostable example.
  - Convert this to a wrapped Android APK (requires additional tooling).
  - Add automatic allocation strategies (e.g., momentum, dollar-cost averaging by ticker).
