const Appointment = require('../models/Appointment');

exports.createAppointment = async (req,res) => {
  const { doctorId, date, time, symptoms } = req.body;
  if (!doctorId || !date || !time) return res.status(400).json({ message: 'Missing fields' });

  const appt = await Appointment.create({
    patient: req.user._id,
    doctor: doctorId,
    date, time, symptoms
  });
  res.status(201).json(appt);
};

exports.getMyAppointments = async (req,res) => {
  let query = {};
  if (req.user.role === 'patient') query.patient = req.user._id;
  else if (req.user.role === 'doctor') query.doctor = req.user._id;
  const appts = await Appointment.find(query).populate('patient doctor', 'name email specialization');
  res.json(appts);
};

exports.updateStatus = async (req,res) => {
  const { id } = req.params;
  const { status } = req.body;
  const appt = await Appointment.findById(id);
  if (!appt) return res.status(404).json({ message: 'Appointment not found' });
  appt.status = status;
  await appt.save();
  res.json(appt);
};
