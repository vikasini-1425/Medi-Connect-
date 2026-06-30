const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const ctrl = require('../controllers/appointmentController');

router.post('/', protect, ctrl.createAppointment);
router.get('/me', protect, ctrl.getMyAppointments);
router.patch('/:id/status', protect, restrictTo('doctor','admin'), ctrl.updateStatus);

module.exports = router;
