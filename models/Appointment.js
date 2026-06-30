const mongoose = require('mongoose');
const apptSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  status: { type: String, enum: ['Pending','Approved','Rejected','Cancelled','Rescheduled'], default: 'Pending' },
  symptoms: String,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Appointment', apptSchema);
