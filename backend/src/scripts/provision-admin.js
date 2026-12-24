import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

async function provisionAdmin() {
  if (!env.ADMIN_NAME || !env.ADMIN_EMAIL || !env.ADMIN_INITIAL_PASSWORD) {
    console.error(
      'Admin provisioning incomplete: ADMIN_NAME, ADMIN_EMAIL, and ADMIN_INITIAL_PASSWORD must be set.'
    );
    process.exit(1);
  }

  if (!env.MONGODB_URI) {
    console.error('MONGODB_URI is required.');
    process.exit(1);
  }

  await mongoose.connect(env.MONGODB_URI);

  const email = env.ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    console.log(`Admin account already exists for ${email}. Skipping creation.`);
    await mongoose.disconnect();
    return;
  }

  const passwordHash = await bcrypt.hash(env.ADMIN_INITIAL_PASSWORD, 12);
  await User.create({
    name: env.ADMIN_NAME.trim(),
    email,
    passwordHash,
    role: 'admin',
  });

  console.log(`Admin account provisioned for ${email}.`);
  await mongoose.disconnect();
}

provisionAdmin().catch((err) => {
  console.error('Admin provisioning failed:', err.message);
  process.exit(1);
});
