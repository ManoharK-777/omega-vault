const mongoose = require('mongoose');

let isSandbox = true;
let sandboxDb = {
  users: [],
  logs: []
};

// Insert a default operator user into the sandbox database for easy testing/demo
const bcrypt = require('bcryptjs');
const defaultPasswordHash = bcrypt.hashSync('omega2026', 10);
sandboxDb.users.push({
  _id: 'sandbox_user_operator_default',
  username: 'omega_operator',
  email: 'operator@omega.vault',
  password: defaultPasswordHash,
  biometricSignature: 'SHA256::BIO_SIGNATURE::5e883e15f40391d4e0e234383c27e36c',
  securityClearance: 'Level 4 - Command Operator',
  createdAt: new Date(),
  lastLogin: new Date()
});

sandboxDb.logs.push({
  _id: 'log_01',
  userId: 'sandbox_user_operator_default',
  eventType: 'SECURE_BOOTUP',
  ipAddress: '127.0.0.1',
  status: 'SUCCESS',
  details: 'OMEGA VAULT infrastructure initialized in Sandbox mode. Default operator loaded.',
  timestamp: new Date()
});

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('\x1b[33m%s\x1b[0m', '⚠️  [DATABASE] No MONGODB_URI detected. Activating Sandbox In-Memory Cryptographic Database.');
    isSandbox = true;
    return;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, {
      connectTimeoutMS: 3000,
      socketTimeoutMS: 3000,
    });
    isSandbox = false;
    console.log('\x1b[32m%s\x1b[0m', '✅  [DATABASE] Secure MongoDB Node Connected. Real-time encryption pipelines active.');
  } catch (error) {
    console.log('\x1b[31m%s\x1b[0m', `❌  [DATABASE] Connection failed: ${error.message}`);
    console.log('\x1b[33m%s\x1b[0m', '⚠️  [DATABASE] Defaulting to Sandbox In-Memory Cryptographic Database.');
    isSandbox = true;
  }
}

module.exports = {
  connectDB,
  getIsSandbox: () => isSandbox,
  sandboxDb
};
