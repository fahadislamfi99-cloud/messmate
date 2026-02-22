const express = require('express');
const router = express.Router();
const Meal = require('../models/Meal');
const Bazar = require('../models/Bazar');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @GET /api/reports/monthly?month=&year=
// Main monthly calculation endpoint
router.get('/monthly', protect, async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || (now.getMonth() + 1);
    const year = parseInt(req.query.year) || now.getFullYear();

    // Get all active members
    const members = await User.find({ isActive: true }).select('name email');

    // Get meal summary per member
    const mealSummary = await Meal.aggregate([
      { $match: { month, year } },
      {
        $group: {
          _id: '$memberId',
          totalBreakfast: { $sum: '$breakfast' },
          totalLunch: { $sum: '$lunch' },
          totalDinner: { $sum: '$dinner' },
          totalMeals: { $sum: '$totalMeals' },
        }
      }
    ]);

    // Get bazar summary per member
    const bazarSummary = await Bazar.aggregate([
      { $match: { month, year } },
      { $group: { _id: '$spendBy', totalSpent: { $sum: '$amount' } } }
    ]);

    // Total bazar expense
    const totalBazarResult = await Bazar.aggregate([
      { $match: { month, year } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalBazar = totalBazarResult.length > 0 ? totalBazarResult[0].total : 0;

    // Total meals across all members
    const totalMealsResult = await Meal.aggregate([
      { $match: { month, year } },
      { $group: { _id: null, total: { $sum: '$totalMeals' } } }
    ]);
    const totalMeals = totalMealsResult.length > 0 ? totalMealsResult[0].total : 0;

    // Meal rate = total bazar / total meals
    const mealRate = totalMeals > 0 ? (totalBazar / totalMeals) : 0;

    // Build per-member report
    const memberReports = members.map(member => {
      const mealData = mealSummary.find(m => m._id.toString() === member._id.toString());
      const bazarData = bazarSummary.find(b => b._id.toString() === member._id.toString());

      const meals = mealData ? mealData.totalMeals : 0;
      const spent = bazarData ? bazarData.totalSpent : 0;
      const mealCost = meals * mealRate;
      const balance = spent - mealCost; // positive = gave more than used, negative = owes

      return {
        memberId: member._id,
        memberName: member.name,
        memberEmail: member.email,
        totalBreakfast: mealData ? mealData.totalBreakfast : 0,
        totalLunch: mealData ? mealData.totalLunch : 0,
        totalDinner: mealData ? mealData.totalDinner : 0,
        totalMeals: meals,
        totalSpent: spent,
        mealCost: parseFloat(mealCost.toFixed(2)),
        balance: parseFloat(balance.toFixed(2)), // positive: will receive, negative: needs to pay
        needsToPay: balance < 0 ? parseFloat(Math.abs(balance).toFixed(2)) : 0,
        willReceive: balance > 0 ? parseFloat(balance.toFixed(2)) : 0,
      };
    });

    res.json({
      success: true,
      report: {
        month, year,
        monthName: new Date(year, month - 1).toLocaleString('default', { month: 'long' }),
        totalBazar: parseFloat(totalBazar.toFixed(2)),
        totalMeals,
        mealRate: parseFloat(mealRate.toFixed(2)),
        memberReports,
        generatedAt: new Date()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/reports/dashboard
router.get('/dashboard', protect, async (req, res) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const [totalMembers, monthlyMeals, monthlyExpenses, todayMeals] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Meal.aggregate([
        { $match: { month, year } },
        { $group: { _id: null, total: { $sum: '$totalMeals' } } }
      ]),
      Bazar.aggregate([
        { $match: { month, year } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Meal.find({
        date: {
          $gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
          $lt: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
        }
      }).populate('memberId', 'name')
    ]);

    // Recent bazar entries
    const recentBazar = await Bazar.find({ month, year })
      .populate('spendBy', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      dashboard: {
        totalMembers,
        monthlyMeals: monthlyMeals.length > 0 ? monthlyMeals[0].total : 0,
        monthlyExpenses: monthlyExpenses.length > 0 ? parseFloat(monthlyExpenses[0].total.toFixed(2)) : 0,
        todayMealsCount: todayMeals.length,
        recentBazar
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
