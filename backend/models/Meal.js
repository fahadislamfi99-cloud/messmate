const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema({
  memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  breakfast: { type: Number, default: 0, min: 0, max: 3 },
  lunch: { type: Number, default: 0, min: 0, max: 3 },
  dinner: { type: Number, default: 0, min: 0, max: 3 },
  totalMeals: { type: Number, default: 0 },
  month: { type: Number, required: true }, // 1-12
  year: { type: Number, required: true },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  note: { type: String },
}, { timestamps: true });

// Auto calculate total meals before save
mealSchema.pre('save', function(next) {
  this.totalMeals = this.breakfast + this.lunch + this.dinner;
  next();
});

// Compound index to prevent duplicate entries
mealSchema.index({ memberId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Meal', mealSchema);
