const mongoose = require('mongoose');
const { getDbMode } = require('../config/db');
const firebaseDb = require('../config/firebase');

// Define standard Mongoose Log Schema
const LogSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  eventType: {
    type: String,
    required: true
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

const MongoLog = mongoose.model('Log', LogSchema);

// Mongoose chainable query emulator
class LogQuery {
  constructor(queryPromise) {
    this.queryPromise = queryPromise;
  }

  then(onFulfilled, onRejected) {
    return this.queryPromise.then(onFulfilled, onRejected);
  }

  sort(sortObj) {
    // Already sorted in our fetch logic, but let's keep it chainable
    return this;
  }

  limit(limitNum) {
    this.queryPromise = this.queryPromise.then(logs => logs.slice(0, limitNum));
    return this;
  }
}

// Log Wrapper
const LogWrapper = {
  // Create a telemetry log
  async create(logData) {
    const mode = getDbMode();
    if (mode === 'mongodb') {
      return MongoLog.create(logData);
    } else if (mode === 'firebase') {
      return firebaseDb.Log.create(logData);
    } else {
      // Sandbox mode
      const { sandboxDb } = require('../config/db');
      const newLog = {
        _id: 'log_' + Math.random().toString(36).substr(2, 9),
        ...logData,
        timestamp: new Date()
      };
      sandboxDb.logs.unshift(newLog);
      if (sandboxDb.logs.length > 100) sandboxDb.logs.pop();
      return newLog;
    }
  },

  // Find telemetry logs with chainable emulations
  find(query = {}) {
    const fetchLogsPromise = (async () => {
      const mode = getDbMode();
      if (mode === 'mongodb') {
        return MongoLog.find(query);
      } else if (mode === 'firebase') {
        const logs = await firebaseDb.Log.find();
        if (query && query.$or) {
          return logs.filter(l => {
            return query.$or.some(q => {
              if (q.userId && l.userId === q.userId) return true;
              if (q.userId === 'SYSTEM' && l.userId === 'SYSTEM') return true;
              return false;
            });
          });
        }
        return logs;
      } else {
        // Sandbox mode
        const { sandboxDb } = require('../config/db');
        let logs = sandboxDb.logs;
        if (query && query.$or) {
          logs = logs.filter(l => {
            return query.$or.some(q => {
              if (q.userId && l.userId === q.userId) return true;
              if (q.userId === 'SYSTEM' && l.userId === 'SYSTEM') return true;
              return false;
            });
          });
        }
        return logs;
      }
    })();

    return new LogQuery(fetchLogsPromise);
  }
};

module.exports = LogWrapper;
