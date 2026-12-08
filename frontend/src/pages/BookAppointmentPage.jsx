import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function getTodayDateString() {
  return new Date().toISOString().split('T')[0];
}

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);

  // Required controlled inputs: doctor, date, timeSlot, visitType
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookingResult, setBookingResult] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchDoctors = async () => {
      setDoctorsLoading(true);
      try {
        const res = await api.get('/doctors');
        if (!active) return;
        const list = res.data?.doctors || res.data?.data || [];
        setDoctors(list);
        if (list.length > 0) {
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          setDoctor(firstAvailable._id);
        }
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load doctors list. Please refresh and try again.');
      } finally {
        if (active) setDoctorsLoading(false);
      }
    };

    fetchDoctors();
    return () => {
      active = false;
    };
  }, [logout, navigate]);

  // Derive payable fee during render — never stored in separate state
  const selectedDoctor = doctors.find((d) => d._id === doctor) || null;
  const baseFee = selectedDoctor ? selectedDoctor.consultationFee : 0;
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(baseFee * 0.8)
      : baseFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookingResult(null);

    if (!doctor || !date || !timeSlot || !visitType) {
      setError('Please select a doctor, date, time slot, and visit type.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post(
        '/appointments',
        {
          doctorId: doctor,
          date,
          timeSlot,
          visitType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setBookingResult(response.data?.appointment || response.data?.data || response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(
        err.response?.data?.message || 'Unable to book appointment. Please check your details.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Clinic Appointment</h1>
          <p className="page-subtitle">
            Select a specialist, consultation mode, and available morning slot.
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-secondary">
          View My Appointments
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {bookingResult && (
        <div className="alert alert-success" role="status">
          <strong>Appointment Confirmed!</strong> Reference Number:{' '}
          <code>{bookingResult.appointmentNo}</code> — Fee: ₹{bookingResult.fee}.{' '}
          <Link to="/my-appointments" style={{ fontWeight: 700, color: '#166534' }}>
            Go to My Appointments
          </Link>
        </div>
      )}

      {doctorsLoading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading available doctors...</p>
        </div>
      ) : (
        <div className="booking-layout">
          <form onSubmit={handleSubmit} className="card form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="booking-doctor">
                Select Doctor
              </label>
              <select
                id="booking-doctor"
                className="form-control"
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                required
              >
                <option value="">-- Choose a Doctor --</option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} ({doc.specialization}) — ₹{doc.consultationFee}
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="booking-date">
                  Appointment Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  className="form-control"
                  value={date}
                  min={getTodayDateString()}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="booking-slot">
                  Time Slot
                </label>
                <select
                  id="booking-slot"
                  className="form-control"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <span className="form-label">Visit Type</span>
              <div className="radio-group">
                <label className={`radio-option${visitType === 'in-person' ? ' selected' : ''}`}>
                  <input
                    type="radio"
                    name="visitType"
                    value="in-person"
                    checked={visitType === 'in-person'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <div>
                    <strong>In-Person</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Standard clinic visit
                    </div>
                  </div>
                </label>

                <label className={`radio-option${visitType === 'video' ? ' selected' : ''}`}>
                  <input
                    type="radio"
                    name="visitType"
                    value="video"
                    checked={visitType === 'video'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <div>
                    <strong>Video Consultation</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      20% discount (80% fee)
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !doctor}
            >
              {submitting ? 'Booking Appointment...' : 'Confirm Booking'}
            </button>
          </form>

          <aside className="fee-summary-box">
            <h2 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>Fee Summary</h2>
            <div className="fee-row">
              <span>Doctor</span>
              <strong>{selectedDoctor ? selectedDoctor.name : 'Not selected'}</strong>
            </div>
            <div className="fee-row">
              <span>Specialization</span>
              <span>{selectedDoctor ? selectedDoctor.specialization : '—'}</span>
            </div>
            <div className="fee-row">
              <span>Availability</span>
              <span
                style={{
                  color: selectedDoctor?.isAvailable ? '#15803d' : '#dc2626',
                  fontWeight: 600,
                }}
              >
                {selectedDoctor ? (selectedDoctor.isAvailable ? 'Available' : 'Unavailable') : '—'}
              </span>
            </div>
            <div className="fee-row">
              <span>Base Consultation Fee</span>
              <span>₹{baseFee}</span>
            </div>
            <div className="fee-row">
              <span>Visit Type Adjustment</span>
              <span>{visitType === 'video' ? '80% (Video)' : '100% (In-Person)'}</span>
            </div>
            <div className="fee-row fee-total">
              <span>Payable Fee</span>
              <span>₹{payableFee}</span>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}

export default BookAppointmentPage;
