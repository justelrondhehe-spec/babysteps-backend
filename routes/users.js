// routes/users.js

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs'); // Need bcrypt for comparing and hashing
const auth = require('../middleware/auth');
const User = require('../models/User');
const Habit = require('../models/Habit');

// @route   PUT /api/users/me/profile
// (This route is the same as before)
router.put('/me/profile', auth, async (req, res) => {
  const { firstName, lastName } = req.body;
  const profileFields = {};
  if (firstName) profileFields.firstName = firstName;
  if (lastName) profileFields.lastName = lastName;
  try {
    let user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: profileFields },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ msg: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// --- NEW ROUTE TO CHANGE PASSWORD ---
// @route   PUT /api/users/me/password
// @desc    Update current user's password
// @access  Private
router.put('/me/password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  try {
    // 1. Get user from DB (including their password hash)
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    // 2. Check if the provided 'currentPassword' is correct
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Incorrect current password' });
    }

    // 3. Hash the new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    // 4. Save the user with the new password
    await user.save();

    res.json({ msg: 'Password updated successfully' });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});
// --- END OF NEW ROUTE ---

// @route   DELETE /api/users/me
// (This route is the same as before)
router.delete('/me', auth, async (req, res) => {
  try {
    await Habit.deleteMany({ user: req.user.id });
    await User.findByIdAndDelete(req.user.id);
    res.json({ msg: 'User account deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;