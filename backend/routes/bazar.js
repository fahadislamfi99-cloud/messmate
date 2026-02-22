const express = require('express');
const router = express.Router();
const Bazar = require('../models/Bazar');
const { protect, adminOnly } = require('../middleware/auth');

// @GET /api/bazar?month=&year=
router.get('/', protect, async (req, res) => {
  try {
    const { month, year } = req.query;
    const filter = {};
    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);

    const expenses = await Bazar.find(filter)
      .populate('spendBy', 'name email')
      .populate('addedBy', 'name')
      .sort({ date: -1 });

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    res.json({ success: true, count: expenses.length, total, expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/bazar
router.post('/', protect, async (req, res) => {
  try {
    const { spendBy, amount, date, description, category } = req.body;
    const expDate = new Date(date);
    const month = expDate.getMonth() + 1;
    const year = expDate.getFullYear();

    const targetSpendBy = (req.user.role === 'member') ? req.user._id : (spendBy || req.user._id);

    const expense = await Bazar.create({
      spendBy: targetSpendBy,
      amount, description, category,
      date: expDate,
      month, year,
      addedBy: req.user._id
    });

    await expense.populate('spendBy', 'name email');
    res.status(201).json({ success: true, message: 'Expense added', expense });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @PUT /api/bazar/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const { amount, description, category, date } = req.body;
    const expense = await Bazar.findById(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });

    if (req.user.role === 'member' && expense.spendBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (amount) expense.amount = amount;
    if (description) expense.description = description;
    if (category) expense.category = category;
    if (date) {
      const expDate = new Date(date);
      expense.date = expDate;
      expense.month = expDate.getMonth() + 1;
      expense.year = expDate.getFullYear();
    }

    await expense.save();
    await expense.populate('spendBy', 'name email');
    res.json({ success: true, message: 'Expense updated', expense });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @DELETE /api/bazar/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const expense = await Bazar.findById(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });

    if (req.user.role === 'member' && expense.spendBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await expense.deleteOne();
    res.json({ success: true, message: 'Expense deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/bazar/by-member?month=&year=
router.get('/by-member', protect, async (req, res) => {
  try {
    const { month, year } = req.query;
    const filter = {};
    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);

    const summary = await Bazar.aggregate([
      { $match: filter },
      { $group: { _id: '$spendBy', totalSpent: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'member' } },
      { $unwind: '$member' },
      { $project: { memberName: '$member.name', totalSpent: 1, count: 1 } }
    ]);

    res.json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
