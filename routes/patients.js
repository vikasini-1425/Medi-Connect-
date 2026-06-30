const express = require('express');
const router = express.Router();
const VaultItem = require('../models/VaultItem');
const { protect } = require('../middleware/auth');

router.post('/vault', protect, async (req,res) => {
  const { title, url, apptId } = req.body;
  if (!title || !url) return res.status(400).json({ message: 'Missing fields' });
  const item = await VaultItem.create({ owner: req.user._id, title, url, apptId });
  res.status(201).json(item);
});

router.get('/vault', protect, async (req,res) => {
  const items = await VaultItem.find({ owner: req.user._id });
  res.json(items);
});

module.exports = router;
