const jwt = require('jsonwebtoken');
const { getIsSandbox, sandboxDb } = require('../config/db');
const User = require('../models/User');

module.exports = async function (req, res, next) {
  // Retrieve token from cookies or Authorization header
  let token = req.cookies.token;

  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      clearance: 'ACCESS_DENIED',
      errorCode: 'SEC_CERTIFICATE_MISSING',
      message: 'OMEGA Core: Authorization credentials missing. Access blocked.'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'omega_quantum_cryptographic_vault_secret_key_2026');
    let user;

    if (getIsSandbox()) {
      user = sandboxDb.users.find(u => u._id === decoded.id || u.username === decoded.username);
    } else {
      user = await User.findById(decoded.id).select('-password');
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        clearance: 'ACCESS_DENIED',
        errorCode: 'IDENTITY_RECORD_NOT_FOUND',
        message: 'OMEGA Core: User trace terminated. Profile signature mismatch.'
      });
    }

    // Attach user record and sandbox status for easy route integration
    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      clearance: 'ACCESS_DENIED',
      errorCode: 'SIGNATURE_TAMPER_DETECTED',
      message: 'OMEGA Core: Cryptographic signature validation failed. Threat matrix alerted.'
    });
  }
};
