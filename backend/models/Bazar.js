const mongoose = require('mongoose');

const bazarSchema = new mongoose.Schema({
  spendBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 0 },
  date: { type: Date, required: true },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  description: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['vegetables', 'meat', 'fish', 'rice', 'oil', 'spices', 'utilities', 'other'],
    default: 'other'
  },
  receipt: { type: String }, // receipt image URL
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Bazar', bazarSchema);
