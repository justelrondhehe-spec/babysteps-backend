// routes/habits.js

const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Habit = require('../models/Habit');

// POST /api/habits (Create) - (No changes)
router.post('/', auth, async (req, res) => {
  const { name, goal, period, reminder } = req.body;
  try {
    const newHabit = new Habit({ name, goal, period, reminder, user: req.user.id });
    const habit = await newHabit.save();
    res.status(201).json(habit);
  } catch (err) { console.error(err.message); res.status(500).send('Server Error'); }
});

// GET /api/habits (Get all) - (No changes)
router.get('/', auth, async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user.id });
    res.json(habits);
  } catch (err) { console.error(err.message); res.status(500).send('Server Error'); }
});

// PUT /api/habits/:id/log (Log progress) - (URL changed slightly)
router.put('/:id/log', auth, async (req, res) => { // <-- Added /log to URL
  try {
    let habit = await Habit.findById(req.params.id);
    if (!habit) return res.status(404).json({ msg: 'Habit not found' });
    if (habit.user.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });

    const newProgress = Math.min(habit.progress + 1, habit.goal);
    habit.progress = newProgress;
    await habit.save();
    res.json(habit);
  } catch (err) { console.error(err.message); res.status(500).send('Server Error'); }
});

// DELETE /api/habits/reset (Reset all) - (No changes)
router.delete('/reset', auth, async (req, res) => {
  try {
    await Habit.deleteMany({ user: req.user.id });
    res.json({ msg: 'All habits reset successfully' });
  } catch (err) { console.error(err.message); res.status(500).send('Server Error'); }
});

// DELETE /api/habits/:id (Delete one) - (No changes)
router.delete('/:id', auth, async (req, res) => {
  try {
    let habit = await Habit.findById(req.params.id);
    if (!habit) return res.status(404).json({ msg: 'Habit not found' });
    if (habit.user.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });

    await Habit.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Habit removed' });
  } catch (err) { console.error(err.message); res.status(500).send('Server Error'); }
});

// --- THIS IS THE NEW EDIT ROUTE ---
// @route   PUT /api/habits/:id
// @desc    Update/Edit a specific habit's details
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { name, goal, period, reminder } = req.body;

  // Build habit object based on fields submitted
  const habitFields = {};
  if (name) habitFields.name = name;
  if (goal) habitFields.goal = goal;
  if (period) habitFields.period = period;
  if (reminder !== undefined) habitFields.reminder = reminder; // Allow setting reminder to null/empty

  try {
    let habit = await Habit.findById(req.params.id);

    if (!habit) return res.status(404).json({ msg: 'Habit not found' });
    if (habit.user.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });

    // Update the habit
    habit = await Habit.findByIdAndUpdate(
      req.params.id,
      { $set: habitFields },
      { new: true } // Return the updated document
    );

    res.json(habit); // Send the updated habit back
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});
// ------------------------------------

module.exports = router;