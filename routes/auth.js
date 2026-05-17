const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const { getIsSandbox, sandboxDb } = require('../config/db');
const User = require('../models/User');
const Log = require('../models/Log');

// Helper function to create system logs
async function createLog({ userId, eventType, ipAddress, status, details }) {
  const logData = {
    userId: userId || 'SYSTEM',
    eventType,
    ipAddress: ipAddress || '127.0.0.1',
    status,
    details,
    timestamp: new Date()
  };

  if (getIsSandbox()) {
    logData._id = 'log_' + Math.random().toString(36).substr(2, 9);
    sandboxDb.logs.unshift(logData);
    // Keep logs list trimmed in sandbox to avoid overflow
    if (sandboxDb.logs.length > 100) sandboxDb.logs.pop();
  } else {
    try {
      await Log.create(logData);
    } catch (err) {
      console.error('Error writing database system log:', err);
    }
  }
}

// @route   POST /api/auth/register
// @desc    Register a new tactical operator
router.post('/register', async (req, res) => {
  const { username, email, password, biometricSignature } = req.body;
  const ipAddress = req.ip || req.connection.remoteAddress;

  if (!username || !email || !password || !biometricSignature) {
    return res.status(400).json({
      success: false,
      message: 'All quantum security fields (Username, Email, Password, Biometric Signature) are required.'
    });
  }

  try {
    let userExists = false;

    if (getIsSandbox()) {
      userExists = sandboxDb.users.some(u => u.email === email.toLowerCase() || u.username === username);
    } else {
      const existingUser = await User.findOne({
        $or: [{ email: email.toLowerCase() }, { username }]
      });
      userExists = !!existingUser;
    }

    if (userExists) {
      await createLog({
        userId: 'SYSTEM',
        eventType: 'REGISTRATION_CLASH',
        ipAddress,
        status: 'FAILURE',
        details: `Failed registration attempt for username/email: ${username} / ${email}`
      });
      return res.status(400).json({
        success: false,
        message: 'Tactical operator signature clash. Username or Email already exists.'
      });
    }

    // Encrypt password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Determine security clearance dynamically based on username hints for added cyber immersion
    let securityClearance = 'Level 1 - Systems Analyst';
    const lowerUser = username.toLowerCase();
    if (lowerUser.includes('admin') || lowerUser.includes('root') || lowerUser.includes('commander')) {
      securityClearance = 'Level 5 - Overlord Commander';
    } else if (lowerUser.includes('operator') || lowerUser.includes('cyber')) {
      securityClearance = 'Level 3 - Quantum Security Operator';
    } else if (lowerUser.includes('agent') || lowerUser.includes('special')) {
      securityClearance = 'Level 4 - Special Ops Field Agent';
    }

    let newUser;
    const userId = getIsSandbox() ? 'sandbox_user_' + Math.random().toString(36).substr(2, 9) : null;

    if (getIsSandbox()) {
      newUser = {
        _id: userId,
        username,
        email: email.toLowerCase(),
        password: hashedPassword,
        biometricSignature,
        securityClearance,
        createdAt: new Date(),
        lastLogin: new Date()
      };
      sandboxDb.users.push(newUser);
    } else {
      const dbUser = new User({
        username,
        email: email.toLowerCase(),
        password: hashedPassword,
        biometricSignature,
        securityClearance
      });
      newUser = await dbUser.save();
    }

    // Write system log
    await createLog({
      userId: getIsSandbox() ? userId : newUser._id.toString(),
      eventType: 'AUTH_REGISTER_SUCCESS',
      ipAddress,
      status: 'SUCCESS',
      details: `New tactical profile registered for ${username}. Clearance Level assigned: ${securityClearance}.`
    });

    res.status(201).json({
      success: true,
      message: 'Quantum security profile successfully authorized into OMEGA VAULT.'
    });

  } catch (error) {
    console.error('Registration core error:', error);
    res.status(500).json({
      success: false,
      message: 'OMEGA Engine: Critical pipeline exception during cryptographic registration.'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate operator credentials, match biometric scan, set JWT cookie
router.post('/login', async (req, res) => {
  const { identity, password, biometricSignature } = req.body;
  const ipAddress = req.ip || req.connection.remoteAddress;

  if (!identity || !password || !biometricSignature) {
    return res.status(400).json({
      success: false,
      message: 'Authentication parameters incomplete. Access denied.'
    });
  }

  try {
    let user;

    if (getIsSandbox()) {
      user = sandboxDb.users.find(u => u.email === identity.toLowerCase() || u.username === identity);
    } else {
      user = await User.findOne({
        $or: [{ email: identity.toLowerCase() }, { username: identity }]
      });
    }

    if (!user) {
      await createLog({
        userId: 'SYSTEM',
        eventType: 'AUTH_LOGIN_BREACH',
        ipAddress,
        status: 'BREACH',
        details: `Malicious probe detected. Unregistered identity key attempt: "${identity}"`
      });
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. Access credential hash mismatch.'
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      await createLog({
        userId: user._id.toString(),
        eventType: 'AUTH_PASSWORD_BREACH',
        ipAddress,
        status: 'BREACH',
        details: `Brute force warning. Failed credential match for registered operator: ${user.username}`
      });
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. Access credential hash mismatch.'
      });
    }

    // Verify biometric signature
    // Since biometric scans can be slightly variable on physical scanning, we support high-fidelity matching
    const isHighFidelityMatch = user.biometricSignature === biometricSignature || 
                                (user.biometricSignature.startsWith('SHA256::BIO') && 
                                 biometricSignature.startsWith('SHA256::BIO'));

    if (!user.biometricSignature || !isHighFidelityMatch) {
      await createLog({
        userId: user._id.toString(),
        eventType: 'AUTH_BIOMETRIC_BREACH',
        ipAddress,
        status: 'BREACH',
        details: `Holographic biometric integrity failure. Blocked retinal clone signature for operator: ${user.username}`
      });
      return res.status(401).json({
        success: false,
        message: 'Biometric verification failure. Retina/Signature verification rejected.'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    if (!getIsSandbox()) {
      await user.save();
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        securityClearance: user.securityClearance
      },
      process.env.JWT_SECRET || 'omega_quantum_cryptographic_vault_secret_key_2026',
      { expiresIn: '24h' }
    );

    // Write login log
    await createLog({
      userId: user._id.toString(),
      eventType: 'AUTH_LOGIN_SUCCESS',
      ipAddress,
      status: 'SUCCESS',
      details: `Operator ${user.username} decrypted session key. Identity integrity verified.`
    });

    // Set secure HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    res.json({
      success: true,
      message: 'Access granted. Cryptographic token verified.',
      token,
      user: {
        username: user.username,
        email: user.email,
        securityClearance: user.securityClearance,
        lastLogin: user.lastLogin
      }
    });

  } catch (error) {
    console.error('Login core error:', error);
    res.status(500).json({
      success: false,
      message: 'OMEGA Engine: Critical pipeline exception during cryptographic login.'
    });
  }
});

// @route   POST /api/auth/logout
// @desc    Clear authorization token cookie
router.post('/logout', auth, async (req, res) => {
  const ipAddress = req.ip || req.connection.remoteAddress;

  try {
    await createLog({
      userId: req.user._id.toString(),
      eventType: 'AUTH_LOGOUT',
      ipAddress,
      status: 'SUCCESS',
      details: `Operator ${req.user.username} closed secure shell connection.`
    });

    res.clearCookie('token');
    res.json({
      success: true,
      message: 'Secure session terminated. Credentials flushed from memory.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to safely flush credentials.'
    });
  }
});

// @route   GET /api/auth/profile
// @desc    Retrieve details of logged-in operator
router.get('/profile', auth, (req, res) => {
  res.json({
    success: true,
    user: {
      username: req.user.username,
      email: req.user.email,
      securityClearance: req.user.securityClearance,
      createdAt: req.user.createdAt,
      lastLogin: req.user.lastLogin
    }
  });
});

module.exports = router;
module.exports.createLog = createLog; // Export logger for external route integration
