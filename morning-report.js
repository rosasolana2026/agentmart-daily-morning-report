#!/usr/bin/env node
/**
 * morning-report.js
 * Daily 6am ET report to Gil via WhatsApp.
 * Covers: Stripe revenue, BedtimeMagic stats, active TODO items.
 */

const fs = require('fs');
const https = require('https');
const { execSync } = require('child_process');

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const STATE_FILE = '/Users/rosalindasolana/.openclaw/workspace/memory/heartbeat-state.json';
const TODO_FILE = '/Users/rosalindasolana/.openclaw/workspace/TODO.md';

function stripeRequest(path) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: 'api.stripe.com',
      path,
      headers: { Authorization: `Bearer ${STRIPE_SECRET_KEY}` }
    };
    https.get(opts, res => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

async function getStripeRevenue() {
  try {
    // Get charges from last 24h
    const since = Math.floor(Date.now() / 1000) - 86400;
    const data = await stripeRequest(`/v1/charges?created[gte]=${since}&limit=100`);
    const charges = data.data || [];
    const succeeded = charges.filter(c => c.status === 'succeeded');
    const total = succeeded.reduce((sum, c) => sum + c.amount, 0);
    return { count: succeeded.length, totalCents: total };
  } catch (e) {
    return { count: 0, totalCents: 0, error: e.message };
  }
}

async function getStripeAllTime() {
  try {
    const data = await stripeRequest('/v1/charges?limit=100');
    const charges = (data.data || []).filter(c => c.status === 'succeeded');
    const total = charges.reduce((sum, c) => sum + c.amount, 0);
    return { count: charges.length, totalCents: total };
  } catch (e) {
    return { count: 0, totalCents: 0, error: e.message };
  }
}

function getState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function getNowTodos() {
  try {
    const content = fs.readFileSync(TODO_FILE, 'utf8');
    const nowSection = content.match(/## 🔥 Now.*?\n([\s\S]*?)(?=\n##)/);
    if (!nowSection) return [];
    return nowSection[1]
      .split('\n')
      .filter(l => l.includes('- [ ]'))
      .map(l => l.replace('- [ ]', '').trim());
  } catch {
    return [];
  }
}

async function main() {
  const [revenue24h, revenueAll, state] = await Promise.all([
    getStripeRevenue(),
    getStripeAllTime(),
    Promise.resolve(getState())
  ]);

  const bm = state.bedtimemagic || {};
  const pendingTodos = getNowTodos();

  // Format revenue
  const rev24hStr = revenue24h.count > 0
    ? `$${(revenue24h.totalCents / 100).toFixed(2)} (${revenue24h.count} sale${revenue24h.count !== 1 ? 's' : ''})`
    : 'none';
  const revAllStr = revenueAll.count > 0
    ? `$${(revenueAll.totalCents / 100).toFixed(2)} all-time (${revenueAll.count} sale${revenueAll.count !== 1 ? 's' : ''})`
    : '$0 all-time';

  const todayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'short', day: 'numeric', timeZone: 'America/New_York'
  });

  const lines = [
    `Good morning Gil — ${todayDate}`,
    '',
    `Revenue: ${rev24hStr} last 24h | ${revAllStr}`,
    `BedtimeMagic: ${bm.followers || 0} followers, ${bm.posts || 0} posts, ${bm.following || 0} following`,
    `Last engagement: ${bm.lastEngagement ? bm.lastEngagement.date?.slice(0, 10) : 'none'}`,
  ];

  if (pendingTodos.length > 0) {
    lines.push('');
    lines.push(`Active tasks: ${pendingTodos.length}`);
    pendingTodos.slice(0, 3).forEach(t => lines.push(`  - ${t}`));
  } else {
    lines.push('');
    lines.push('Now queue: clear — ready for next mission');
  }

  lines.push('');
  lines.push('— Rosalinda');

  console.log(lines.join('\n'));
}

main().catch(e => {
  console.error('morning-report error:', e.message);
  process.exit(1);
});
