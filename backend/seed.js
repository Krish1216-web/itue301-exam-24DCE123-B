require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'General Physician',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Cardiology',
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Deshmukh',
    specialization: 'Orthopedics',
    consultationFee: 850,
    isAvailable: true,
  },
  {
    name: 'Dr. Neha Kapoor',
    specialization: 'Dermatology',
    consultationFee: 750,
    isAvailable: false,
  },
];

async function seed() {
  const doctorEmail = process.env.SEED_DOCTOR_EMAIL;
  const doctorPassword = process.env.SEED_DOCTOR_PASSWORD;
  const doctorName = process.env.SEED_DOCTOR_NAME || 'Dr. Aarav Mehta';
  const doctorPhone = process.env.SEED_DOCTOR_PHONE || '9876543210';

  if (
    !doctorEmail ||
    !doctorPassword ||
    doctorPassword === 'replace_with_a_strong_doctor_password'
  ) {
    throw new Error(
      'Missing secure doctor seed credentials. Set SEED_DOCTOR_EMAIL and SEED_DOCTOR_PASSWORD in backend/.env.'
    );
  }

  await connectDB(process.env.MONGO_URI);

  // Ensure schema indexes (including partial unique slot index) exist in MongoDB
  await Promise.all([User.syncIndexes(), Doctor.syncIndexes(), Appointment.syncIndexes()]);

  let createdDoctors = 0;
  let existingDoctors = 0;

  for (const docData of SEED_DOCTORS) {
    const existing = await Doctor.findOne({
      name: docData.name,
      specialization: docData.specialization,
    });
    if (existing) {
      existingDoctors += 1;
    } else {
      await Doctor.create(docData);
      createdDoctors += 1;
    }
  }

  const normalizedEmail = doctorEmail.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });

  let doctorAccountStatus = 'existing';
  if (!existingUser) {
    await User.create({
      name: doctorName,
      email: normalizedEmail,
      password: doctorPassword, // Hashed via User schema bcrypt pre-save hook
      phone: doctorPhone,
      role: 'doctor',
    });
    doctorAccountStatus = 'created';
  }

  console.log(
    `[SEED] Doctors: ${createdDoctors} created, ${existingDoctors} already present (total ${SEED_DOCTORS.length}, including 1 unavailable).`
  );
  console.log(`[SEED] Doctor account (${normalizedEmail}): ${doctorAccountStatus} with role "doctor".`);
}

seed()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('[SEED ERROR]', err.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
