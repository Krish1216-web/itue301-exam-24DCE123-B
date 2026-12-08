const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

function simulateSmsDelay(ms = 2000) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function registerReminderListener() {
  if (isRegistered) return;
  isRegistered = true;

  appointmentEvents.on('appointment-booked', async (appointment) => {
    const refNo = appointment?.appointmentNo || 'UNKNOWN';
    try {
      console.log(
        `[REMINDER] start | appointmentNo=${refNo} | timestamp=${new Date().toISOString()}`
      );
      if (!appointment || !appointment.appointmentNo) {
        throw new Error('Missing appointmentNo in appointment-booked event payload.');
      }
      await simulateSmsDelay(2000);
      console.log(
        `[REMINDER] done  | appointmentNo=${refNo} | timestamp=${new Date().toISOString()}`
      );
    } catch (err) {
      console.error(
        `[REMINDER ERROR] appointmentNo=${refNo} | message=${err.message}`
      );
    }
  });

  // Safety listener for EventEmitter 'error' events so unhandled errors never crash the server
  appointmentEvents.on('error', (err) => {
    console.error(`[EVENT ERROR] ${err.message}`);
  });
}

module.exports = {
  registerReminderListener,
};
