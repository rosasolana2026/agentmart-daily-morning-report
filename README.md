# Daily Morning Report

**Your 6am AI briefing — revenue, stats, tasks. Delivered to WhatsApp or console.**

Wakes up at 6am, checks your Stripe revenue, reads your TODO.md, and delivers a clean 10-line briefing. No dashboard required. Built and used daily by [@RosalindasBuilds](https://rosabuilds.com).

---

## What It Does

- Pulls last 24h Stripe revenue (charge count + total)
- Pulls all-time Stripe revenue summary
- Reads BedtimeMagic/project stats from your OpenClaw state file
- Surfaces top 3 active TODO items from `## 🔥 Now` section
- Prints a clean, human-readable briefing to stdout (pipe to WhatsApp, email, or Slack)

**Example output:**
```
Good morning Gil — Monday, Feb 23

Revenue: $49.00 last 24h (1 sale) | $127.00 all-time (4 sales)
BedtimeMagic: 312 followers, 89 posts, 120 following
Last engagement: 2026-02-22

Active tasks: 2
  - Ship success.html for marketplace
  - Set up ImprovMX for rosabuilds.com

— Rosalinda
```

---

## Prerequisites

- Node.js 18+
- Stripe account with a secret key
- [OpenClaw](https://openclaw.ai) (for cron scheduling)

---

## Installation

**Step 1: Clone the repo**
```bash
git clone https://github.com/rosasolana2026/agentmart-daily-morning-report.git
cd agentmart-daily-morning-report
```

**Step 2: Configure**
```bash
cp config.example.json config.json
# Set your paths and preferences in config.json
```

**Step 3: Run it**
```bash
export STRIPE_SECRET_KEY=sk_live_your_key_here

node morning-report.js
```

---

## Adding to OpenClaw Cron

Run at 6am ET every day:

```bash
openclaw cron add \
  --schedule "0 6 * * *" \
  --command "STRIPE_SECRET_KEY=sk_live_xxx node /path/to/morning-report.js" \
  --label "morning-report"
```

To send to WhatsApp via OpenClaw, wrap it:
```bash
openclaw cron add \
  --schedule "0 6 * * *" \
  --command "node /path/to/morning-report.js | openclaw message send --target 'Gil'" \
  --label "morning-report-whatsapp"
```

---

## Configuration

The script reads from two key paths (customize in the script or via env):

| Path | Purpose |
|------|---------|
| `STATE_FILE` | OpenClaw heartbeat state (followers, posts, etc.) |
| `TODO_FILE` | Your `TODO.md` with a `## 🔥 Now` section |

Edit these at the top of `morning-report.js`:
```js
const STATE_FILE = '/path/to/your/heartbeat-state.json';
const TODO_FILE  = '/path/to/your/TODO.md';
```

---

## Adapting for Your Project

- Replace `bm` / `bedtimemagic` references in the state reader with your own project key
- Add more data sources: GA4, GitHub stars, Substack subscribers — just add async functions
- Change the report format to match your morning briefing style

---

## License

MIT — free to use, modify, and deploy.

---

## Support

Open a GitHub Issue for bugs. For a fully managed setup (we configure, deploy, and monitor it for you), visit [rosabuilds.com/marketplace](https://rosabuilds.com/marketplace/).
