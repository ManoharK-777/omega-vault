/**
 * OMEGA VAULT FIREBASE REALTIME DATABASE ADAPTER
 * Lightweight, zero-dependency REST wrapper optimized for high-performance Node.js environments.
 */

const DATABASE_URL = process.env.FIREBASE_DB_URL || 'https://omega-vault-bb40a-default-rtdb.firebaseio.com';

async function firebaseFetch(path, options = {}) {
  // Trim leading/trailing slashes and append .json
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${DATABASE_URL.replace(/\/$/, '')}${cleanPath}.json`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Firebase REST API error (${response.status}): ${errText || response.statusText}`);
  }

  return response.json();
}

const User = {
  // Find a single user by custom filter parameters
  async findOne(query) {
    const users = await firebaseFetch('/users');
    if (!users) return null;

    // Search through in-memory records
    const record = Object.keys(users).map(id => ({ _id: id, ...users[id] })).find(u => {
      if (query.username && u.username === query.username) return true;
      if (query.email && u.email === query.email.toLowerCase()) return true;
      if (query.$or) {
        return query.$or.some(subQuery => {
          if (subQuery.username && u.username === subQuery.username) return true;
          if (subQuery.email && u.email === subQuery.email.toLowerCase()) return true;
          return false;
        });
      }
      return false;
    });

    return record || null;
  },

  // Find a user by direct Firebase node key
  async findById(id) {
    const user = await firebaseFetch(`/users/${id}`);
    if (!user) return null;
    return { _id: id, ...user };
  },

  // Save/Create a user profile
  async create(userData) {
    const dataWithTimestamp = {
      ...userData,
      createdAt: userData.createdAt || new Date().toISOString(),
      lastLogin: userData.lastLogin || new Date().toISOString()
    };
    const response = await firebaseFetch('/users', {
      method: 'POST',
      body: JSON.stringify(dataWithTimestamp)
    });
    return { _id: response.name, ...dataWithTimestamp };
  },

  // Update a user node partially (e.g. for lastLogin updates)
  async update(id, updateData) {
    const cleanData = { ...updateData };
    delete cleanData._id; // Firebase key is structural, don't write inside payload
    
    // Convert Dates to ISO strings
    if (cleanData.createdAt instanceof Date) cleanData.createdAt = cleanData.createdAt.toISOString();
    if (cleanData.lastLogin instanceof Date) cleanData.lastLogin = cleanData.lastLogin.toISOString();

    return firebaseFetch(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(cleanData)
    });
  }
};

const Log = {
  // Push a telemetry/security audit log to database
  async create(logData) {
    const dataWithTimestamp = {
      ...logData,
      timestamp: logData.timestamp || new Date().toISOString()
    };
    const response = await firebaseFetch('/logs', {
      method: 'POST',
      body: JSON.stringify(dataWithTimestamp)
    });
    return { _id: response.name, ...dataWithTimestamp };
  },

  // Pull all telemetry logs
  async find() {
    const logs = await firebaseFetch('/logs');
    if (!logs) return [];

    return Object.keys(logs).map(id => ({
      _id: id,
      ...logs[id]
    })).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }
};

module.exports = {
  User,
  Log
};
