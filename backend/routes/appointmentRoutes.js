const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');

const router = express.Router();

router.post('/', authGuard, validateAppointment, createAppointment);
router.get('/my', authGuard, getMyAppointments);
router.patch('/:id/cancel', authGuard, cancelAppointment);
router.patch('/:id/status', authGuard, authorize('doctor'), updateAppointmentStatus);

module.exports = router;
