const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(userId){
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

exports.register = async (req,res) => {
  const { name, email, password, role, specialization } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });

  const exist = await User.findOne({ email });
  if (exist) return res.status(400).json({ message: 'User already exists' });

  const user = await User.create({ name, email, password, role: role || 'patient', specialization });
  const token = signToken(user._id);
  res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
};

exports.login = async (req,res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Missing fields' });

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await user.matchPassword(password);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const token = signToken(user._id);
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
};
