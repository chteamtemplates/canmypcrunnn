# CanMyPCRun — Project Structure

## 📁 File Layout

```
canmypcrun/
├── index.html          ← Main homepage (SPA entry point)
├── styles.css          ← All styles (CSS variables, responsive)
├── script.js           ← All logic: routing, compat check, FPS, affiliate
├── games.json          ← Game database (add new games here)
│
├── can-i-run-gta-v/
│   └── index.html      ← Static game page (clean URL: /can-i-run-gta-v)
├── can-i-run-fortnite/
│   └── index.html
├── can-i-run-valorant/
│   └── index.html
├── ... (20 game folders total)
│
└── README.md
```

## 🎮 Adding a New Game

1. Open `games.json`
2. Add a new entry to the `games` array:

```json
{
  "id": "your-game-slug",
  "name": "Display Name",
  "fullName": "Full Game Name",
  "genre": "Genre",
  "icon": "🎯",
  "year": 2025,
  "developer": "Developer Name",
  "description": "Game description for SEO and the page.",
  "slug": "your-game-slug",
  "minimum": {
    "ram_gb": 8,
    "cpu": "Intel Core i5-XXXX / AMD Ryzen 5 XXXX",
    "cpu_tier": 2,
    "gpu": "NVIDIA GTX XXXX / AMD RX XXXX",
    "gpu_tier": 2,
    "storage_gb": 50,
    "os": "Windows 10 64-bit"
  },
  "recommended": {
    "ram_gb": 16,
    "cpu": "Intel Core i7-XXXX / AMD Ryzen 7 XXXX",
    "cpu_tier": 3,
    "gpu": "NVIDIA RTX XXXX / AMD RX XXXX",
    "gpu_tier": 3,
    "storage_gb": 50,
    "os": "Windows 10 64-bit"
  }
}
```

3. Create the folder: `can-i-run-your-game-slug/`
4. Copy any existing game's `index.html` into it and update the slug/title/description.

## 💰 Monetization Setup

### Google AdSense
Uncomment the AdSense script in `index.html` and replace `ca-pub-XXXXXXXX` with your publisher ID.

Ad placements are marked in the HTML with comments:
- `<!-- Google AdSense: ca-pub-XXXXXXXX | Slot: XXXXXXXXXX | 728x90 Leaderboard -->`
- Replace slot IDs from your AdSense dashboard

### Affiliate Links
Update the `affiliates` section in `games.json`:
```json
"affiliates": {
  "ram": [{ "label": "...", "url": "YOUR_AFFILIATE_URL", "price": "$XX", "tag": "Best Value" }],
  "gpu": [...],
  "ssd": [...]
}
```
Affiliate cards automatically appear when a user's specs are below recommended.

## 🔗 SEO — Clean URLs (Server Config)

### Apache (.htaccess)
```apache
RewriteEngine On
RewriteRule ^can-i-run-([a-z0-9-]+)/?$ /can-i-run-$1/index.html [L]
```

### Nginx
```nginx
location ~ ^/can-i-run-(.+)$ {
    try_files /can-i-run-$1/index.html =404;
}
```

### Vercel / Netlify
The folder structure (`can-i-run-{slug}/index.html`) works natively with static hosting — no config needed.

## 📊 CPU / GPU Tiers

| Tier | CPU | GPU |
|------|-----|-----|
| 1 | i3 / Ryzen 3 | GTX 1050 Ti / RX 570 |
| 2 | i5 / Ryzen 5 | GTX 1660 / RX 5600 XT |
| 3 | i7 / Ryzen 7 | RTX 3070 / RX 6700 XT |
| 4 | i9 / Ryzen 9 | RTX 4080 / RX 7900 XTX |
