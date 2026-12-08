import React from 'react';

const STATUS_CLASS_MAP = {
  booked: 'status-booked',
  'checked-in': 'status-checked-in',
  'in-consultation': 'status-in-consultation',
  completed: 'status-completed',
  cancelled: 'status-cancelled',
};

function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '--/--/----';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return String(dateInput);

  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const statusClass = STATUS_CLASS_MAP[status] || 'status-cancelled';
  const isVideo = visitType === 'video';
  const canCancel = status === 'booked';

  return (
    <article className="appointment-card" data-testid={`appointment-card-${appointmentNo}`}>
      <div className="appointment-card-top">
        <span className="appointment-no">{appointmentNo}</span>
        <div className="badge-group">
          {isVideo && <span className="video-badge">VIDEO</span>}
          <span className={`status-badge ${statusClass}`}>{status}</span>
        </div>
      </div>

      <div>
        <h3 className="appointment-doctor">{doctorName}</h3>
      </div>

      <div className="appointment-meta">
        <div className="meta-item">
          <span>Date</span>
          <strong>{formatDateDDMMYYYY(date)}</strong>
        </div>
        <div className="meta-item">
          <span>Time Slot</span>
          <strong>{timeSlot}</strong>
        </div>
        <div className="meta-item">
          <span>Visit Type</span>
          <strong style={{ textTransform: 'capitalize' }}>{visitType}</strong>
        </div>
        <div className="meta-item">
          <span>Consultation Fee</span>
          <strong>₹{fee}</strong>
        </div>
      </div>

      <div className="appointment-card-footer">
        <span className="fee-amount">Payable: ₹{fee}</span>
        {canCancel && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel && onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}

export default AppointmentCard;
