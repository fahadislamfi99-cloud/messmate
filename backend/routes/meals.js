const express = require('express');
const router = express.Router();
const Meal = require('../models/Meal');
const { protect, adminOnly } = require('../middleware/auth');

// @GET /api/meals?month=&year=&memberId=
router.get('/', protect, async (req, res) => {
  try {
    const { month, year, memberId } = req.query;
    const filter = {};
    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);
    if (memberId) filter.memberId = memberId;
    else if (req.user.role === 'member') filter.memberId = req.user._id;

    const meals = await Meal.find(filter)
      .populate('memberId', 'name email')
      .sort({ date: -1 });
    res.json({ success: true, count: meals.length, meals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/meals - Add/update meal entry
router.post('/', protect, async (req, res) => {
  try {
    const { memberId, date, breakfast, lunch, dinner, note } = req.body;
    const mealDate = new Date(date);
    const month = mealDate.getMonth() + 1;
    const year = mealDate.getFullYear();

    // Only admin/manager can add for other members
    const targetMemberId = (req.user.role === 'member') ? req.user._id : (memberId || req.user._id);

    const mealData = {
      memberId: targetMemberId,
      date: mealDate,
      breakfast: breakfast || 0,
      lunch: lunch || 0,
      dinner: dinner || 0,
      month, year, note,
      addedBy: req.user._id
    };

    const meal = await Meal.findOneAndUpdate(
      { memberId: targetMemberId, date: mealDate },
      mealData,
      { upsert: true, new: true, runValidators: true }
    ).populate('memberId', 'name email');

    res.status(201).json({ success: true, message: 'Meal saved successfully', meal });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @PUT /api/meals/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const { breakfast, lunch, dinner, note } = req.body;
    const meal = await Meal.findById(req.params.id);
    if (!meal) return res.status(404).json({ success: false, message: 'Meal not found' });

    // Only admin or owner can update
    if (req.user.role === 'member' && meal.memberId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    meal.breakfast = breakfast ?? meal.breakfast;
    meal.lunch = lunch ?? meal.lunch;
    meal.dinner = dinner ?? meal.dinner;
    meal.note = note || meal.note;
    await meal.save();

    res.json({ success: true, message: 'Meal updated', meal });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @DELETE /api/meals/:id
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const meal = await Meal.findByIdAndDelete(req.params.id);
    if (!meal) return res.status(404).json({ success: false, message: 'Meal not found' });
    res.json({ success: true, message: 'Meal deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/meals/summary?month=&year=
router.get('/summary', protect, async (req, res) => {
  try {
    const { month, year } = req.query;
    const filter = {};
    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);

    const summary = await Meal.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$memberId',
          totalBreakfast: { $sum: '$breakfast' },
          totalLunch: { $sum: '$lunch' },
          totalDinner: { $sum: '$dinner' },
          totalMeals: { $sum: '$totalMeals' },
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'member'
        }
      },
      { $unwind: '$member' },
      {
        $project: {
          memberName: '$member.name',
          memberEmail: '$member.email',
          totalBreakfast: 1,
          totalLunch: 1,
          totalDinner: 1,
          totalMeals: 1
        }
      }
    ]);

    res.json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
