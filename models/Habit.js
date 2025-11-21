// models/Habit.js

const mongoose = require('mongoose');

const HabitSchema = new mongoose.Schema({
  // This is the CRITICAL line.
  // It links this habit to a specific user in the 'User' collection.
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  goal: {
    type: Number,
    required: true,
    default: 1
  },
  period: {
    type: String, // 'day', 'week', 'month'
    required: true,
    default: 'day'
  },
  progress: {
    type: Number,
    required: true,
    default: 0
  },
  // --- THIS IS THE NEW LINE ---
  reminder: {
    type: String, // We'll store it as a "HH:mm" string
    default: null
  }
  // --------------------------
});

module.exports = mongoose.model('Habit', HabitSchema);