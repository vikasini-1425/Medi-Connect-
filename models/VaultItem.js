const mongoose = require('mongoose');
const vSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  apptId: String,
  title: String,
  url: String,
  ts: { type: Date, default: Date.now }
});
module.exports = mongoose.model('VaultItem', vSchema);
