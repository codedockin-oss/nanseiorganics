/**
 * Make sure the store owner's admin account exists, using ADMIN_EMAIL and ADMIN_PASSWORD
 * from backend/.env (the deploy writes them from the GitHub secrets).
 *
 *   - no account with that email yet  -> create it as a verified admin with ADMIN_PASSWORD
 *   - account exists                   -> make sure it is a verified admin; its password is NOT changed
 *   - either value missing             -> do nothing
 *
 * Never prints the password. Safe to run on every deploy.
 *   cd backend && node seeders/ensure-admin.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = String(process.env.ADMIN_PASSWORD || '');

async function main() {
  if (!email || !password) { console.log('Admin account: ADMIN_EMAIL or ADMIN_PASSWORD not set, skipped'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { console.log('Admin account: ADMIN_EMAIL is not a valid email, skipped'); return; }
  if (password.length < 8) { console.log('Admin account: ADMIN_PASSWORD is shorter than 8 characters, skipped'); return; }

  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  try {
    const user = await User.findOne({ email });
    if (!user) {
      await User.create({ firstName: 'Store', lastName: 'Admin', email, password, role: 'admin', emailVerified: true });
      console.log('Admin account: created');
    } else if (user.role !== 'admin' || !user.emailVerified) {
      await User.updateOne({ _id: user._id }, { $set: { role: 'admin', emailVerified: true } });
      console.log('Admin account: existing account given admin rights (password unchanged)');
    } else {
      console.log('Admin account: already set up (password unchanged)');
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch(err => { console.error('Admin account: failed -', err.message); process.exit(1); });
