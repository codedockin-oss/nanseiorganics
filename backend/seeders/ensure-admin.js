/**
 * Make sure the store owner's admin account exists, using ADMIN_EMAIL and ADMIN_PASSWORD
 * (the deploy passes them from the GitHub secrets).
 *
 *   - no account with that email yet  -> create it as a verified admin with ADMIN_PASSWORD
 *   - account exists                   -> make sure it is a verified admin
 *   - ADMIN_PASSWORD changed since the last deploy -> set it as the password
 *     (an unchanged secret leaves the password alone, so a password reset by email
 *      and any reset link already sent keep working after a deploy)
 *   - either value missing             -> do nothing
 *
 * Spaces or a line break at the start/end of the secret are ignored (they cannot be typed in a password box).
 * Never prints the password. Safe to run on every deploy.
 *   cd backend && node seeders/ensure-admin.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const rawPassword = String(process.env.ADMIN_PASSWORD || '');
const password = rawPassword.trim();

async function main() {
  if (!email || !password) { console.log('Admin account: ADMIN_EMAIL or ADMIN_PASSWORD not set, skipped'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { console.log('Admin account: ADMIN_EMAIL is not a valid email, skipped'); return; }
  if (password.length < 8) { console.log('Admin account: ADMIN_PASSWORD is shorter than 8 characters, skipped'); return; }
  if (password !== rawPassword) console.log('Admin account: note - spaces or a line break around ADMIN_PASSWORD were ignored');

  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  try {
    const secretHash = await bcrypt.hash(password, 10);
    const user = await User.findOne({ email }).select('+password +adminSecretHash');
    if (!user) {
      const created = await User.create({ firstName: 'Store', lastName: 'Admin', email, password, role: 'admin', emailVerified: true });
      await User.updateOne({ _id: created._id }, { $set: { adminSecretHash: secretHash } });
      console.log('Admin account: created');
      return;
    }
    const changes = [];
    if (user.role !== 'admin') { user.role = 'admin'; changes.push('admin rights'); }
    if (!user.emailVerified) { user.emailVerified = true; changes.push('verified'); }
    const secretChanged = !user.adminSecretHash || !(await bcrypt.compare(password, user.adminSecretHash));
    if (secretChanged) {
      user.adminSecretHash = secretHash;
      if (!user.password || !(await user.comparePassword(password))) {
        user.password = password;               // hashed by the model before saving
        user.loginAttempts = 0;
        user.lockUntil = null;
        changes.push('password set from ADMIN_PASSWORD');
      } else {
        changes.push('password already matches ADMIN_PASSWORD');
      }
    }
    if (!changes.length) { console.log('Admin account: already set up, ADMIN_PASSWORD unchanged so the password was left alone'); return; }
    await user.save({ validateBeforeSave: false });
    console.log('Admin account: updated (' + changes.join(', ') + ')');
  } finally {
    await mongoose.disconnect();
  }
}

main().catch(err => { console.error('Admin account: failed -', err.message); process.exit(1); });
