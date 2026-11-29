const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const { requireAuth } = require('../middleware/auth');

// GET /api/coupons — admin: list all coupons
router.get('/', requireAuth, async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/coupons — admin: create a coupon
router.post('/', requireAuth, async (req, res) => {
  try {
    const rawCode = String(req.body.code || '').trim().toUpperCase();
    if (!rawCode || !/^[A-Z0-9_-]{2,32}$/.test(rawCode)) {
      return res.status(400).json({ error: 'Code must be 2–32 letters, numbers, dashes, or underscores.' });
    }

    const type = req.body.type === 'fixed' ? 'fixed' : 'percent';
    const value = Number(req.body.value);
    if (!Number.isFinite(value) || value <= 0 || (type === 'percent' && value > 90)) {
      return res.status(400).json({
        error: type === 'percent' ? 'Percent must be between 1 and 90.' : 'Discount amount must be greater than 0.',
      });
    }

    const minOrder = Math.max(0, Number(req.body.minOrder) || 0);
    const maxDiscount = req.body.maxDiscount ? Number(req.body.maxDiscount) : null;
    const maxUses = req.body.maxUses ? Math.max(1, parseInt(req.body.maxUses, 10)) : null;
    const expiresAt = req.body.expiresAt ? new Date(req.body.expiresAt) : null;

    const existing = await Coupon.findOne({ code: rawCode });
    if (existing) {
      return res.status(409).json({ error: `Coupon code "${rawCode}" already exists.` });
    }

    const coupon = await Coupon.create({
      code: rawCode,
      type,
      value,
      minOrder,
      maxDiscount: maxDiscount && maxDiscount > 0 ? maxDiscount : null,
      maxUses,
      expiresAt: expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null,
      note: String(req.body.note || '').trim(),
      active: true,
    });

    res.status(201).json(coupon);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/coupons/:id/toggle — admin: pause/resume coupon
router.patch('/:id/toggle', requireAuth, async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ error: 'Coupon not found' });
    coupon.active = !coupon.active;
    await coupon.save();
    res.json(coupon);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/coupons/:id — admin: delete coupon
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ error: 'Coupon not found' });
    res.json({ message: 'Coupon deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
