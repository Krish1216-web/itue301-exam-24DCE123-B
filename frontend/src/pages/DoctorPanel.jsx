import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const NEXT_STATUS_OPTIONS = ['checked-in', 'in-consultation', 'completed'];

function DoctorPanel() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [appointmentId, setAppointmentId] = useState('');
  const [targetStatus, setTargetStatus] = useState('checked-in');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    let active = true;
    const loadDoctors = async () => {
      try {
        const res = await api.get('/doctors');
        if (!active) return;
        setDoctors(res.data?.doctors || res.data?.data || []);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
        }
      } finally {
        if (active) setLoadingDoctors(false);
      }
    };
    loadDoctors();
    return () => {
      active = false;
    };
  }, [logout, navigate]);

  const handleToggleAvailability = async (doctor) => {
    setError('');
    setFeedback('');
    try {
      const res = await api.patch(`/doctors/${doctor._id}`, {
        isAvailable: !doctor.isAvailable,
      });
      const updated = res.data?.doctor || res.data?.data;
      if (updated) {
        setDoctors((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));
        setFeedback(`Updated availability for ${updated.name} (cache invalidated).`);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Failed to update doctor availability.');
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    if (!appointmentId.trim()) {
      setError('Please enter an Appointment ObjectId to update status.');
      return;
    }

    setUpdatingStatus(true);
    try {
      const res = await api.patch(`/appointments/${appointmentId.trim()}/status`, {
        status: targetStatus,
      });
      const updated = res.data?.appointment || res.data?.data;
      setFeedback(
        `Appointment ${updated?.appointmentNo || appointmentId} transitioned to "${updated?.status || targetStatus}".`
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Unable to transition appointment status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            Welcome, {user?.name || 'Doctor'}. Manage consultation statuses and clinic availability.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {feedback && (
        <div className="alert alert-success" role="status">
          {feedback}
        </div>
      )}

      <div className="doctor-panel-grid">
        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '8px' }}>
            Appointment Status Workflow
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Status update placeholder and progression tool: appointments advance strictly in order
            (<code>booked → checked-in → in-consultation → completed</code>).
          </p>

          <form onSubmit={handleStatusUpdate} className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="dp-appointment-id">
                Appointment ID
              </label>
              <input
                id="dp-appointment-id"
                type="text"
                className="form-control"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                placeholder="Paste MongoDB appointment _id"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="dp-next-status">
                Next Status
              </label>
              <select
                id="dp-next-status"
                className="form-control"
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value)}
              >
                {NEXT_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={updatingStatus}>
              {updatingStatus ? 'Updating...' : 'Update Appointment Status'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '8px' }}>
            Doctor Availability Controls
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            Toggling availability updates MongoDB and invalidates the <code>doctors:all</code> cache.
          </p>

          {loadingDoctors ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading doctors...</p>
          ) : (
            <div>
              {doctors.map((doc) => (
                <div key={doc._id} className="doctor-status-row">
                  <div>
                    <strong>{doc.name}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {doc.specialization} • ₹{doc.consultationFee}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn ${doc.isAvailable ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => handleToggleAvailability(doc)}
                  >
                    {doc.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default DoctorPanel;
