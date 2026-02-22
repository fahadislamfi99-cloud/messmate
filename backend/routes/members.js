const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// @GET /api/members - Get all members
router.get('/', protect, async (req, res) => {
  try {
    const members = await User.find({ isActive: true }).select('-password').sort({ name: 1 });
    res.json({ success: true, count: members.length, members });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/members/all - Get all including inactive (admin)
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const members = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: members.length, members });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/members - Add new member (admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }
    const member = await User.create({ name, email, password: password || 'mess1234', phone, role: role || 'member' });
    res.status(201).json({ success: true, message: 'Member added successfully', member: member.toJSON() });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @PUT /api/members/:id - Update member
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { name, phone, role, isActive } = req.body;
    const member = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone, role, isActive },
      { new: true, runValidators: true }
    ).select('-password');

    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    res.json({ success: true, message: 'Member updated', member });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @DELETE /api/members/:id - Deactivate member
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const member = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    ).select('-password');
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    res.json({ success: true, message: 'Member deactivated', member });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
