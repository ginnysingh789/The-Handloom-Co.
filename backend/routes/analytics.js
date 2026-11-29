const express = require('express');
const router = express.Router();
const PageView = require('../models/PageView');
const { requireAuth } = require('../middleware/auth');

const BOT_UA_RE = /bot|crawler|spider|crawling|headless|lighthouse|preview|curl|wget|python-requests/i;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toUtcDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function formatDateLabel(dateKey) {
  const [, m, d] = dateKey.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}

function calcPercentChange(current, previous) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

// POST /api/analytics/visit — public lightweight page-visit recorder
router.post('/visit', async (req, res) => {
  try {
    const ua = req.get('user-agent') || '';
    if (BOT_UA_RE.test(ua)) return res.status(204).end();

    const { path: visitPath, visitorId } = req.body || {};
    if (
      typeof visitPath !== 'string' ||
      !visitPath.startsWith('/') ||
      visitPath.startsWith('/admin') ||
      typeof visitorId !== 'string' ||
      visitorId.length < 4 ||
      visitorId.length > 64
    ) {
      return res.status(400).json({ error: 'Invalid visit payload' });
    }

    await PageView.create({
      path: visitPath.slice(0, 200),
      visitorId: visitorId.slice(0, 64),
    });

    res.status(204).end();
  } catch (err) {
    console.error('Analytics visit error:', err.message);
    res.status(500).json({ error: 'Failed to record visit' });
  }
});

// GET /api/analytics/stats?days=30 — admin-only traffic stats (max 60 days due to TTL)
router.get('/stats', requireAuth, async (req, res) => {
  try {
    const requested = parseInt(req.query.days, 10);
    const days = Number.isFinite(requested) ? Math.min(Math.max(requested, 1), 60) : 30;

    const now = new Date();
    const startDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (days - 1)));

    const [dailyRows, totalsRow] = await Promise.all([
      PageView.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            views: { $sum: 1 },
            visitorsSet: { $addToSet: '$visitorId' },
          },
        },
        {
          $project: {
            _id: 0,
            date: '$_id',
            views: 1,
            visitors: { $size: '$visitorsSet' },
          },
        },
      ]),
      PageView.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: null,
            totalViews: { $sum: 1 },
            visitorsSet: { $addToSet: '$visitorId' },
          },
        },
        {
          $project: {
            _id: 0,
            totalViews: 1,
            totalVisitors: { $size: '$visitorsSet' },
          },
        },
      ]),
    ]);

    const byDate = new Map(dailyRows.map((row) => [row.date, row]));
    const series = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate() + i));
      const key = toUtcDateKey(d);
      const row = byDate.get(key);
      series.push({
        date: key,
        label: formatDateLabel(key),
        visitors: row ? row.visitors : 0,
        views: row ? row.views : 0,
      });
    }

    const totalVisitors = totalsRow[0]?.totalVisitors || 0;
    const totalViews = totalsRow[0]?.totalViews || 0;
    const todayVisitors = series[series.length - 1]?.visitors || 0;
    const yesterdayVisitors = series.length >= 2 ? series[series.length - 2].visitors : 0;
    const todayChangePct = calcPercentChange(todayVisitors, yesterdayVisitors);

    const counts = series.map((s) => s.visitors);
    const high = counts.length ? Math.max(...counts) : 0;
    const low = counts.length ? Math.min(...counts) : 0;

    res.json({
      days,
      ttlDays: 60,
      totalVisitors,
      totalViews,
      todayVisitors,
      yesterdayVisitors,
      todayChangePct,
      high,
      low,
      series,
    });
  } catch (err) {
    console.error('Analytics stats error:', err.message);
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

module.exports = router;
