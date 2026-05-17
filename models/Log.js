const mongoose = require('mongoose');

const LogSchema = new mongoose.Schema({
  userId: {
    type: String, // String type to support both Mongoose ObjectIds and Sandbox Mock IDs
    required: true
  },
  eventType: {
    type: String,
    required: true // e.g., 'AUTH_REGISTER', 'AUTH_LOGIN', 'VAULT_DECRYPT', 'THREAT_ALERT'
  },
  ipAddress: {
    type: String,
    default: 'unknown'
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILURE', 'BREACH'],
    required: true
  },
  details: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Log', LogSchema);
