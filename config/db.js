const mongoose = require('mongoose');

// Available modes: 'mongodb', 'firebase', 'sandbox'
let dbMode = 'sandbox';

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
  const firebaseUri = process.env.FIREBASE_DB_URL;
  const mongoUri = process.env.MONGODB_URI;

  // 1. Check if Firebase is configured
  if (firebaseUri) {
    try {
      // Validate that the Firebase endpoint is reachable by sending a lightweight probe
      const res = await fetch(`${firebaseUri.replace(/\/$/, '')}/.json`, { method: 'GET' });
      if (res.ok) {
        dbMode = 'firebase';
        console.log('\x1b[32m%s\x1b[0m', '✅  [DATABASE] Firebase Realtime Cloud Core Synced. High-speed encrypted tunnels online.');
        return;
      }
    } catch (error) {
      console.log('\x1b[31m%s\x1b[0m', `❌  [DATABASE] Firebase validation connection failed: ${error.message}`);
    }
  }

  // 2. Fallback to MongoDB if configured
  if (mongoUri) {
    try {
      mongoose.set('strictQuery', true);
      await mongoose.connect(mongoUri, {
        connectTimeoutMS: 3000,
        socketTimeoutMS: 3000,
      });
      dbMode = 'mongodb';
      console.log('\x1b[32m%s\x1b[0m', '✅  [DATABASE] Secure MongoDB Node Connected. Real-time encryption pipelines active.');
      return;
    } catch (error) {
      console.log('\x1b[31m%s\x1b[0m', `❌  [DATABASE] MongoDB connection failed: ${error.message}`);
    }
  }

  // 3. Fallback to Sandbox Mode
  dbMode = 'sandbox';
  console.log('\x1b[33m%s\x1b[0m', '⚠️  [DATABASE] No remote database links active. Defaulted to local in-memory Sandbox Mode.');
}

module.exports = {
  connectDB,
  getDbMode: () => dbMode,
  getIsSandbox: () => dbMode === 'sandbox',
  sandboxDb
};
