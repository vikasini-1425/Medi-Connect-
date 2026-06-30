const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

router.post('/feedback', protect, async (req,res) => {
  const { doctorId, rating, comment } = req.body;
  if (!doctorId || !rating) return res.status(400).json({ message: 'Missing fields' });
  const f = await Feedback.create({ patient: req.user._id, doctor: doctorId, rating, comment });
  // update doctor's rating (simple averaging using all feedbacks)
  const docs = await Feedback.find({ doctor: doctorId });
  const avg = docs.reduce((s,d)=>s+d.rating, 0) / docs.length;
  await User.findByIdAndUpdate(doctorId, { rating: avg });
  res.status(201).json(f);
});

router.get('/:doctorId/feedback', async (req,res) => {
  const feedbacks = await Feedback.find({ doctor: req.params.doctorId }).populate('patient','name');
  res.json(feedbacks);
});

module.exports = router;


