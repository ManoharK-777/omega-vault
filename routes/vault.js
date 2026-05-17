const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getIsSandbox, getDbMode, sandboxDb } = require('../config/db');
const Log = require('../models/Log');
const { createLog } = require('./auth');

// Static variables to simulate live system load fluctuations
let mockBlockedThreats = 1428;
let mockActiveEncryptedNodes = 48;

// @route   GET /api/vault/metrics
// @desc    Retrieve dynamic server statistics & infrastructure node statuses
router.get('/metrics', async (req, res) => {
  // Fluctuating values for immersive real-time feeling
  mockBlockedThreats += Math.floor(Math.random() * 2);
  const cpuLoad = (12.4 + Math.random() * 8.5).toFixed(1);
  const memoryUsage = (44.2 + Math.random() * 2.1).toFixed(1);
  
  let databaseStatus = 'SANDBOX_ISOLATED';
  const mode = getDbMode();
  if (mode === 'firebase') {
    databaseStatus = 'FIREBASE_CONNECTED';
  } else if (mode === 'mongodb') {
    databaseStatus = 'ATLAS_SYNC_CONNECTED';
  }
  
  res.json({
    success: true,
    metrics: {
      cpuLoad: `${cpuLoad}%`,
      memoryUsage: `${memoryUsage}%`,
      blockedThreats: mockBlockedThreats,
      activeNodes: mockActiveEncryptedNodes,
      databaseStatus,
      quantumEntropy: (Math.random() * 1000).toFixed(4),
      timeSync: new Date().toISOString()
    }
  });
});

// @route   GET /api/vault/logs
// @desc    Retrieve security system audit trails (protected)
router.get('/logs', auth, async (req, res) => {
  try {
    let logs;

    if (getIsSandbox()) {
      // Return sandbox logs. Since it is already in reverse order, just grab them.
      // If clearance level is 4 or 5, return all logs. Otherwise, return only logs related to this user!
      const isHighClearance = req.user.securityClearance.includes('Level 3') || 
                              req.user.securityClearance.includes('Level 4') || 
                              req.user.securityClearance.includes('Level 5');
      if (isHighClearance) {
        logs = sandboxDb.logs;
      } else {
        logs = sandboxDb.logs.filter(l => l.userId === req.user._id || l.userId === 'SYSTEM');
      }
    } else {
      const isHighClearance = req.user.securityClearance.includes('Level 3') || 
                              req.user.securityClearance.includes('Level 4') || 
                              req.user.securityClearance.includes('Level 5');
      if (isHighClearance) {
        logs = await Log.find().sort({ timestamp: -1 }).limit(30);
      } else {
        logs = await Log.find({
          $or: [{ userId: req.user._id.toString() }, { userId: 'SYSTEM' }]
        }).sort({ timestamp: -1 }).limit(15);
      }
    }

    res.json({
      success: true,
      logs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to access security database log buffers.'
    });
  }
});

// @route   POST /api/vault/decrypt
// @desc    Decrypt specific vault data chunk (simulated cryptographic pipeline)
router.post('/decrypt', auth, async (req, res) => {
  const { nodeSelector } = req.body;
  const ipAddress = req.ip || req.connection.remoteAddress;

  if (!nodeSelector) {
    return res.status(400).json({
      success: false,
      message: 'Select a secure vault data node to run decryption protocol.'
    });
  }

  // Simulated premium encrypted vault nodes
  const vaultNodes = {
    blueprint_node: {
      name: 'AI Neural Core Blueprint v7.2',
      clearanceRequired: 3,
      encryptedData: 'U2FsdGVkX1+vGg3B12389148asfhaskjfh284729352...',
      decryptedData: {
        codename: 'PROJECT_PROMETHEUS',
        coreFrequencies: '14.8 THz Quantum Coherence',
        synapticWeightHash: '0xFA39C8DE92B30129B7F',
        neuralLayers: '16,384 holographic attention pipelines',
        architectStatus: 'DECRYPTED & UNLOCKED'
      }
    },
    satellite_node: {
      name: 'Quantum Communications Relay Array',
      clearanceRequired: 4,
      encryptedData: 'U2FsdGVkX189234789asdhkjashd8723948asdfb...',
      decryptedData: {
        uplinkCoordinates: '82° 04\' W, 12° 55\' S (Orbital Vector Gamma)',
        transponderBand: 'Sub-space Graviton Modulation 48-G',
        relayTelemetryStatus: 'OPERATIONAL - DECRYPTED BY OPERATOR CONSOLE'
      }
    },
    ledger_node: {
      name: 'OMEGA Core Financial Trust Ledger',
      clearanceRequired: 5,
      encryptedData: 'U2FsdGVkX19283478923hjkahsdkljfh238947823...',
      decryptedData: {
        vaultLiquidity: '8.4B OMEGA Quantum Units',
        reserveTokenAddress: '0x00000000000000000000000000000000OMEGAV1',
        blockIntegrity: '100% cryptographic consensus matching server state'
      }
    }
  };

  const selectedNode = vaultNodes[nodeSelector];

  if (!selectedNode) {
    return res.status(404).json({
      success: false,
      message: 'Vault node locator failed. Targeted sector not established.'
    });
  }

  // Check clearance level
  const userClearanceStr = req.user.securityClearance;
  let userClearanceLevel = 1; // Default
  if (userClearanceStr.includes('Level 5') || userClearanceStr.includes('Command')) userClearanceLevel = 5;
  else if (userClearanceStr.includes('Level 4') || userClearanceStr.includes('Special')) userClearanceLevel = 4;
  else if (userClearanceStr.includes('Level 3') || userClearanceStr.includes('Quantum')) userClearanceLevel = 3;

  if (userClearanceLevel < selectedNode.clearanceRequired) {
    await createLog({
      userId: req.user._id.toString(),
      eventType: 'UNAUTHORIZED_DECRYPTION_BREACH',
      ipAddress,
      status: 'BREACH',
      details: `OPERATOR CLEARANCE BLOCK: ${req.user.username} tried to decrypt ${selectedNode.name} (Required: Level ${selectedNode.clearanceRequired}, Actual: ${userClearanceLevel})`
    });

    return res.status(403).json({
      success: false,
      clearance: 'ACCESS_DENIED',
      message: `Incompatible clearance keys. Target node requires clearance Level ${selectedNode.clearanceRequired} or higher. Warning recorded.`
    });
  }

  // Successful decryption
  await createLog({
    userId: req.user._id.toString(),
    eventType: 'VAULT_DECRYPT',
    ipAddress,
    status: 'SUCCESS',
    details: `Successfully decrypted secure data node: ${selectedNode.name} using ${req.user.username}'s active keys.`
  });

  res.json({
    success: true,
    nodeName: selectedNode.name,
    encryptedHash: selectedNode.encryptedData,
    decryptedData: selectedNode.decryptedData,
    decryptionSpeed: `${(15 + Math.random() * 45).toFixed(0)}ms`,
    quantumIntegrity: '99.9999992% Cryptographic Coherence'
  });
});

module.exports = router;
