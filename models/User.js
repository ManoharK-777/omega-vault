const mongoose = require('mongoose');
const { getDbMode } = require('../config/db');
const firebaseDb = require('../config/firebase');

// Define standard Mongoose User Schema
const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  biometricSignature: {
    type: String,
    required: true
  },
  securityClearance: {
    type: String,
    default: 'Level 1 - Operator'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
});

const MongoUser = mongoose.model('User', UserSchema);

// Document instance wrapper mimicking Mongoose active-record pattern
class UserDocument {
  constructor(data, mongoDoc = null) {
    Object.assign(this, data);
    if (mongoDoc) {
      this._mongoDoc = mongoDoc;
    }
  }

  // Active record save method
  async save() {
    const mode = getDbMode();
    if (mode === 'mongodb') {
      if (this._mongoDoc) {
        const saved = await this._mongoDoc.save();
        Object.assign(this, saved.toObject());
      } else {
        const doc = new MongoUser(this);
        const saved = await doc.save();
        this._mongoDoc = saved;
        Object.assign(this, saved.toObject());
      }
      return this;
    } else if (mode === 'firebase') {
      if (this._id) {
        await firebaseDb.User.update(this._id, this);
      } else {
        const saved = await firebaseDb.User.create(this);
        Object.assign(this, saved);
      }
      return this;
    } else {
      // Sandbox mode fallback
      const { sandboxDb } = require('../config/db');
      if (this._id) {
        const idx = sandboxDb.users.findIndex(u => u._id === this._id);
        if (idx !== -1) {
          this.lastLogin = new Date();
          sandboxDb.users[idx] = { ...this };
        }
      } else {
        this._id = 'sandbox_user_' + Math.random().toString(36).substr(2, 9);
        this.createdAt = new Date();
        this.lastLogin = new Date();
        sandboxDb.users.push({ ...this });
      }
      return this;
    }
  }

  // Support JSON serialization
  toJSON() {
    const copy = { ...this };
    delete copy._mongoDoc;
    return copy;
  }
}

// Model wrapper mimicking static Mongoose query APIs
const UserWrapper = function(data) {
  return new UserDocument(data);
};

// Copy static methods onto the wrapper constructor
UserWrapper.findOne = async function(query) {
  const mode = getDbMode();
  if (mode === 'mongodb') {
    const doc = await MongoUser.findOne(query);
    return doc ? new UserDocument(doc.toObject(), doc) : null;
  } else if (mode === 'firebase') {
    const record = await firebaseDb.User.findOne(query);
    return record ? new UserDocument(record) : null;
  } else {
    // Sandbox mode
    const { sandboxDb } = require('../config/db');
    const record = sandboxDb.users.find(u => {
      if (query.username && u.username === query.username) return true;
      if (query.email && u.email === query.email.toLowerCase()) return true;
      if (query.$or) {
        return query.$or.some(sub => {
          if (sub.username && u.username === sub.username) return true;
          if (sub.email && u.email === sub.email.toLowerCase()) return true;
          return false;
        });
      }
      return false;
    });
    return record ? new UserDocument({ ...record }) : null;
  }
};

UserWrapper.findById = async function(id) {
  const mode = getDbMode();
  if (mode === 'mongodb') {
    const doc = await MongoUser.findById(id);
    return doc ? new UserDocument(doc.toObject(), doc) : null;
  } else if (mode === 'firebase') {
    const record = await firebaseDb.User.findById(id);
    return record ? new UserDocument(record) : null;
  } else {
    const { sandboxDb } = require('../config/db');
    const record = sandboxDb.users.find(u => u._id === id);
    return record ? new UserDocument({ ...record }) : null;
  }
};

// Expose schema structure for reference
UserWrapper.schema = UserSchema;

module.exports = UserWrapper;
