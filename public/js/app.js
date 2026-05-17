/* ==========================================================================
   OMEGA VAULT DYNAMIC UI FRONTEND CONTROLLERS
   ========================================================================== */

// API configuration: dynamic base URL depending on host location
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? '' 
  : 'https://omega-vault-backend.onrender.com'; // Replace with actual Render deployment URL

// Global state trackers
let activeSessionToken = null;
let currentOperator = null;
let metricsInterval = null;
let canvasAnimationId = null;

// Preloader simulator boot sequence logs
const bootLogs = [
  { text: '[INIT] OMEGA Quantum Cryptographic Core loading...', type: 'info' },
  { text: '[SYSTEM] Securing localized memory addresses... Done.', type: 'success' },
  { text: '[SECURITY] Activating anti-tamper grid layers...', type: 'info' },
  { text: '[SYSTEM] Initializing biometric scanning hardware interface...', type: 'info' },
  { text: '[SUCCESS] Biometric optical array calibrated.', type: 'success' },
  { text: '[NETWORK] Pinging central database coordinates...', type: 'info' },
  { text: '[DATABASE] Local connection pool initialized.', type: 'info' },
  { text: '[SECURITY] Synchronizing JWT identity authority...', type: 'success' },
  { text: '[READY] Vault infrastructure standing by. Operational clearance Level 1-5 expected.', type: 'success' }
];

// Canvas Charts Trackers
let cpuHistory = Array(20).fill(15);
let memoryHistory = Array(20).fill(45);

document.addEventListener('DOMContentLoaded', () => {
  runBootPreloader();
  checkExistingSession();
  setupEventListeners();
});

function setupEventListeners() {
  // Navigation Tabs
  document.getElementById('btn-tab-login').addEventListener('click', () => switchAuthTab('login'));
  document.getElementById('btn-tab-register').addEventListener('click', () => switchAuthTab('register'));

  // Authorization Forms
  document.getElementById('login-form').addEventListener('submit', (e) => handleLogin(e));
  document.getElementById('register-form').addEventListener('submit', (e) => handleRegister(e));

  // Biometrics scans triggers
  document.getElementById('login-scan-btn').addEventListener('click', () => startBiometricScan('login'));
  document.getElementById('register-scan-btn').addEventListener('click', () => startBiometricScan('register'));

  // Decryption Nodes
  document.getElementById('btn-decrypt-blueprint').addEventListener('click', () => decryptVaultSector('blueprint_node'));
  document.getElementById('btn-decrypt-satellite').addEventListener('click', () => decryptVaultSector('satellite_node'));
  document.getElementById('btn-decrypt-ledger').addEventListener('click', () => decryptVaultSector('ledger_node'));

  // Threat Intrusion simulator trigger
  document.getElementById('simulate-breach-btn').addEventListener('click', () => triggerBreachSimulation());

  // Logout action flush trigger
  document.getElementById('system-logout-btn').addEventListener('click', () => handleLogout());
}

// 1. FUTURISTIC SYSTEM PRELOADER RUNNER
function runBootPreloader() {
  const preloader = document.getElementById('boot-preloader');
  const feed = document.getElementById('boot-logs-feed');
  const progressFill = document.getElementById('boot-progress');
  const percentageDisp = document.getElementById('boot-percentage');
  const mainShell = document.getElementById('main-container');

  let logIndex = 0;
  let progress = 0;

  // Stream logs dynamically
  const logInterval = setInterval(() => {
    if (logIndex < bootLogs.length) {
      const log = bootLogs[logIndex];
      const p = document.createElement('p');
      p.className = `boot-log ${log.type}`;
      p.textContent = log.text;
      feed.appendChild(p);
      feed.scrollTop = feed.scrollHeight;
      logIndex++;
    }
  }, 220);

  // Smoothly increment progress bar
  const progressInterval = setInterval(() => {
    if (progress < 100) {
      progress += Math.floor(Math.random() * 4) + 1;
      if (progress > 100) progress = 100;
      progressFill.style.width = `${progress}%`;
      percentageDisp.textContent = `${progress.toString().padStart(2, '0')}%`;
    } else {
      clearInterval(logInterval);
      clearInterval(progressInterval);
      
      // Delay slightly at 100% for dramatic cinematic effect
      setTimeout(() => {
        preloader.classList.add('fade-out');
        mainShell.classList.remove('hidden');
        showNotification('VAULT INTEL', 'System core boot sequence completed. Integrity verified.', 'success');
        
        // Connect and pull initial server metrics status
        fetchSystemMetrics();
        startMetricsPolling();
      }, 600);
    }
  }, 75);
}

// 2. AUTHENTICATION TAB SYSTEM SWITCHER
function switchAuthTab(tab) {
  const loginTab = document.getElementById('btn-tab-login');
  const registerTab = document.getElementById('btn-tab-register');
  const loginView = document.getElementById('login-form-view');
  const registerView = document.getElementById('register-form-view');

  if (tab === 'login') {
    loginTab.classList.add('active');
    registerTab.classList.remove('active');
    loginView.classList.add('active');
    registerView.classList.remove('active');
  } else {
    loginTab.classList.remove('active');
    registerTab.classList.add('active');
    loginView.classList.remove('active');
    registerView.classList.add('active');
  }
}

// 3. SECURE COOKIE / JWT SESSION CHECKER
async function checkExistingSession() {
  const token = sessionStorage.getItem('token') || localStorage.getItem('token');
  if (!token) return;

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await res.json();
    
    if (data.success) {
      activeSessionToken = token;
      unlockDashboard(data.user);
      showNotification('SESSION RESTORED', `Welcome back, Commander ${data.user.username}. Session keys active.`, 'success');
    }
  } catch (error) {
    // Silent fail if no token or expired, keep dashboard locked
  }
}

// 4. QUANTUM BIOMETRIC SCANNERS (SIMULATED HIGH-TECH)
function startBiometricScan(mode) {
  const isReg = mode === 'register';
  
  // Element selections
  const triggerBtn = document.getElementById(`${mode}-scan-btn`);
  const submitBtn = document.getElementById(`${mode}-submit-btn`);
  const hiddenSig = document.getElementById(`${mode}-biometric-sig`);
  
  // Custom scan graphic container mapping
  const scannerCircle = isReg ? document.querySelector('#scanner-visuals .scanner-circle') : null;
  const statusLabel = isReg ? document.getElementById('scanner-status-text') : document.getElementById('login-scanner-status');
  const accuracyLabel = isReg ? document.getElementById('scanner-accuracy-val') : null;
  const hashLabel = isReg ? document.getElementById('scanner-hash-val') : null;

  // Toggle animation triggers
  triggerBtn.disabled = true;
  triggerBtn.textContent = 'SCANNING IN PROGRESS...';
  
  if (scannerCircle) {
    scannerCircle.classList.add('active', 'scanning-run');
    scannerCircle.classList.remove('complete-run');
  }
  
  if (statusLabel) {
    statusLabel.textContent = isReg ? 'RETINAL SWEEP ACTIVE' : 'CAPTURING CRYPTO MATRIX';
    statusLabel.className = 'status-scanning';
  }

  let currentAcc = 0;
  
  // Smoothly increment accuracy metric
  const scanInterval = setInterval(() => {
    if (currentAcc < 99) {
      currentAcc += (Math.random() * 8) + 3;
      if (currentAcc > 99) currentAcc = 99.98;
      
      if (accuracyLabel) {
        accuracyLabel.textContent = `${currentAcc.toFixed(2)}%`;
      }
    } else {
      clearInterval(scanInterval);
      
      // Complete biometric processing
      const bioHash = 'SHA256::BIO::' + Math.random().toString(16).substr(2, 8).toUpperCase() + '_' + Date.now().toString().slice(-4);
      hiddenSig.value = bioHash;

      triggerBtn.textContent = 'IDENTITY MAP SECURED';
      triggerBtn.disabled = false;

      if (scannerCircle) {
        scannerCircle.classList.add('complete-run');
      }

      if (statusLabel) {
        statusLabel.textContent = 'VERIFICATION CONFIRMED';
        statusLabel.className = 'status-complete';
        if (!isReg) {
          statusLabel.classList.add('complete');
        }
      }

      if (hashLabel) {
        hashLabel.textContent = bioHash;
      }

      // Check inputs validation before enabling auth button
      checkFormInputs(mode);
      showNotification('BIOMETRIC VALIDATED', 'Biometric signature mapped successfully to localized buffer.', 'success');
    }
  }, 100);
}

// 5. INPUT VALIDATOR UTILITY
function checkFormInputs(mode) {
  const isReg = mode === 'register';
  const submitBtn = document.getElementById(`${mode}-submit-btn`);
  const hiddenSig = document.getElementById(`${mode}-biometric-sig`);
  
  let inputsFilled = false;
  if (isReg) {
    const user = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const pass = document.getElementById('register-password').value;
    inputsFilled = user.length > 2 && email.length > 5 && pass.length > 5 && hiddenSig.value.length > 0;
  } else {
    const ident = document.getElementById('login-identity').value;
    const pass = document.getElementById('login-password').value;
    inputsFilled = ident.length > 2 && pass.length > 3 && hiddenSig.value.length > 0;
  }

  if (inputsFilled) {
    submitBtn.disabled = false;
    submitBtn.classList.remove('disabled-state');
  } else {
    submitBtn.disabled = true;
    submitBtn.classList.add('disabled-state');
  }
}

// Listen for inputs typed to toggle button access
['login-identity', 'login-password'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => checkFormInputs('login'));
});
['register-username', 'register-email', 'register-password'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => checkFormInputs('register'));
});

// 6. REGISTRATION HANDLER API
async function handleRegister(e) {
  e.preventDefault();

  const username = document.getElementById('register-username').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;
  const biometricSignature = document.getElementById('register-biometric-sig').value;

  const submitBtn = document.getElementById('register-submit-btn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'SYNTHESIZING MATRIX PROFILE...';

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, biometricSignature })
    });

    const data = await res.json();

    if (data.success) {
      showNotification('REGISTRATION SUCCESS', 'Quantum profile stored. Proceeding to Decryption tab.', 'success');
      
      // Auto transition to login tab and fill identity
      switchAuthTab('login');
      document.getElementById('login-identity').value = username;
      resetRegisterForm();
    } else {
      showNotification('REGISTRATION FAILED', data.message || 'Identity clash registered.', 'warn');
    }
  } catch (error) {
    showNotification('SERVER EXCEPTION', 'Failed to route packet pipelines to authorization core.', 'warn');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'INITIALIZE CORE MEMORY';
    checkFormInputs('register');
  }
}

function resetRegisterForm() {
  document.getElementById('register-form').reset();
  document.getElementById('register-biometric-sig').value = '';
  document.getElementById('scanner-status-text').textContent = 'AWAITING TRIGGER';
  document.getElementById('scanner-status-text').className = 'status-warning';
  document.getElementById('scanner-accuracy-val').textContent = '0.00%';
  document.getElementById('scanner-hash-val').textContent = 'NONE';
  const scannerCircle = document.querySelector('#scanner-visuals .scanner-circle');
  scannerCircle.className = 'scanner-circle';
  document.getElementById('register-scan-btn').textContent = 'ENGAGE RETINA SCANNER';
}

// 7. SECURE LOGIN HANDLER API
async function handleLogin(e) {
  e.preventDefault();

  const identity = document.getElementById('login-identity').value;
  const password = document.getElementById('login-password').value;
  const biometricSignature = document.getElementById('login-biometric-sig').value;

  const submitBtn = document.getElementById('login-submit-btn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'DECRYPTING CORE KEY...';

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identity, password, biometricSignature })
    });

    const data = await res.json();

    if (data.success) {
      activeSessionToken = data.token;
      sessionStorage.setItem('token', data.token);
      localStorage.setItem('token', data.token);

      showNotification('ACCESS GRANTED', 'Session certificate decrypted. Command Center active.', 'success');
      unlockDashboard(data.user);
      
      // Write to console log
      appendTerminalLine(`[SYSTEM] Operator authenticated. Welcome back, Commander ${data.user.username}.`);
      appendTerminalLine(`[INFO] Decryption token loaded: ${data.token.slice(0, 30)}...`);
    } else {
      showNotification('SECURITY BLOCK', data.message || 'Credential hashes do not align.', 'warn');
    }
  } catch (error) {
    showNotification('SERVER EXCEPTION', 'Connection rejected by host engine core.', 'warn');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'DECRYPT VAULT CORE';
    checkFormInputs('login');
  }
}

// 8. UNLOCK COMMAND DASHBOARD
function unlockDashboard(user) {
  currentOperator = user;
  
  // Transition lock overlay
  document.getElementById('dashboard-lock').classList.add('unlocked');
  document.getElementById('dashboard-unlocked').classList.add('visible');

  // Fill in active user displays
  document.getElementById('operator-name-disp').textContent = user.username.toUpperCase();
  document.getElementById('operator-clearance-disp').textContent = user.securityClearance;
  
  // Populate Session Matrix Displays
  document.getElementById('matrix-username').textContent = user.username;
  document.getElementById('matrix-clearance').textContent = user.securityClearance;
  document.getElementById('matrix-timestamp').textContent = new Date(user.lastLogin).toLocaleTimeString();
  document.getElementById('matrix-token-hash').textContent = activeSessionToken ? activeSessionToken.slice(0, 24) + '...' : 'ACTIVE_SESSION_JWT_KEY';

  // Request logs for operator
  fetchSecurityLogs();
}

// 9. SECURITY LOGS STREAM LOADER
async function fetchSecurityLogs() {
  if (!activeSessionToken) return;
  try {
    const res = await fetch(`${API_BASE_URL}/api/vault/logs`, {
      headers: {
        'Authorization': `Bearer ${activeSessionToken}`
      }
    });
    const data = await res.json();

    if (data.success && data.logs) {
      const container = document.getElementById('threat-logs-feed');
      container.innerHTML = ''; // clear initial

      data.logs.forEach(log => {
        appendThreatLog(log);
      });
    }
  } catch (error) {
    // Logging pipeline disconnected
  }
}

function appendThreatLog(log) {
  const container = document.getElementById('threat-logs-feed');
  const line = document.createElement('div');
  line.className = 'threat-log-line';

  let badgeType = 'info';
  if (log.status === 'BREACH' || log.status === 'FAILURE') badgeType = 'threat';
  if (log.eventType === 'AUTH_REGISTER_SUCCESS' || log.eventType === 'AUTH_LOGIN_SUCCESS') badgeType = 'success';

  const timeStr = new Date(log.timestamp).toLocaleTimeString();

  line.innerHTML = `
    <span class="threat-log-time">[${timeStr}]</span>
    <div>
      <span class="threat-badge ${badgeType}">${log.eventType}</span>
      <span>${log.details}</span>
    </div>
  `;

  container.insertBefore(line, container.firstChild);
  if (container.children.length > 30) container.removeChild(container.lastChild);
}

// 10. SYSTEM METRICS POLLING ENGINE & GRAPHICS CANVAS
function startMetricsPolling() {
  metricsInterval = setInterval(() => {
    fetchSystemMetrics();
    if (currentOperator) {
      fetchSecurityLogs();
    }
  }, 3500);

  // Initial call to generate charts loop
  renderCanvasCharts();
}

async function fetchSystemMetrics() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/vault/metrics`);
    const data = await res.json();

    if (data.success && data.metrics) {
      const m = data.metrics;

      // Update basic badges
      document.getElementById('metric-cpu').textContent = m.cpuLoad;
      document.getElementById('metric-memory').textContent = m.memoryUsage;
      document.getElementById('metric-nodes').textContent = m.activeNodes.toString().padStart(2, '0');
      document.getElementById('metric-threats').textContent = m.blockedThreats;

      // Update Global DB badge
      const dbBadge = document.getElementById('global-db-status');
      const dbText = document.getElementById('db-status-text');

      if (m.databaseStatus === 'FIREBASE_CONNECTED') {
        dbBadge.className = 'security-status-badge firebase-mode';
        dbText.textContent = 'SECURE FIREBASE CLOUD DATABASE SYNCED';
      } else if (m.databaseStatus === 'SANDBOX_ISOLATED') {
        dbBadge.className = 'security-status-badge sandbox-mode';
        dbText.textContent = 'SANDBOX PROTOCOL ACTIVE (LOCAL MOCK)';
      } else {
        dbBadge.className = 'security-status-badge online-mode';
        dbText.textContent = 'SECURE QUANTUM ATLAS NODES LINKED';
      }

      // Add values to historical graph lists
      const cpuVal = parseFloat(m.cpuLoad);
      const memVal = parseFloat(m.memoryUsage);

      cpuHistory.push(cpuVal);
      cpuHistory.shift();

      memoryHistory.push(memVal);
      memoryHistory.shift();
    }
  } catch (error) {
    // Metrics poll error
  }
}

// Draw dynamic grid lines inside widgets using Canvas APIs
function renderCanvasCharts() {
  const drawChart = (canvasId, dataArr, color) => {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Auto adjust canvas sizing mapping
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = 40;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid lines
    ctx.strokeStyle = 'rgba(232, 241, 255, 0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < canvas.width; i += 30) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }

    // Draw line plot
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();

    const step = canvas.width / (dataArr.length - 1);
    dataArr.forEach((val, i) => {
      // Map metric load 0-100% to canvas height 40px
      const y = canvas.height - (val / 100 * canvas.height);
      const x = i * step;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.stroke();

    // Fill under glow
    ctx.lineTo(canvas.width, canvas.height);
    ctx.lineTo(0, canvas.height);
    ctx.closePath();
    ctx.fillStyle = color === '#00F0FF' ? 'rgba(0, 240, 255, 0.04)' : 'rgba(255, 46, 154, 0.04)';
    ctx.fill();
  };

  drawChart('cpu-load-canvas', cpuHistory, '#00F0FF');
  drawChart('memory-load-canvas', memoryHistory, '#FF2E9A');

  canvasAnimationId = requestAnimationFrame(renderCanvasCharts);
}

// 11. INTERACTIVE VAULT CODES DECRYPTION WIDGETS
async function decryptVaultSector(sector) {
  if (!currentOperator) return;

  // Toggle button indicator states
  const btns = ['btn-decrypt-blueprint', 'btn-decrypt-satellite', 'btn-decrypt-ledger'];
  btns.forEach(id => {
    document.getElementById(id).classList.remove('active');
  });

  const activeBtnMap = {
    blueprint_node: 'btn-decrypt-blueprint',
    satellite_node: 'btn-decrypt-satellite',
    ledger_node: 'btn-decrypt-ledger'
  };

  document.getElementById(activeBtnMap[sector]).classList.add('active');

  appendTerminalLine(`[SECURE DECRYPT] Activating pipeline sequence on sector node: "${sector.toUpperCase()}"...`);

  try {
    const res = await fetch(`${API_BASE_URL}/api/vault/decrypt`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${activeSessionToken}`
      },
      body: JSON.stringify({ nodeSelector: sector })
    });

    const data = await res.json();

    if (data.success) {
      appendTerminalLine(`[SUCCESS] Decryption completed in ${data.decryptionSpeed}. Integrity Coherence: ${data.quantumIntegrity}.`, 'success-code');
      appendTerminalLine(`[UNLOCKED DATA NODE]: ${data.nodeName}`);
      
      // Clean display of the decrypted JSON payload
      const lines = JSON.stringify(data.decryptedData, null, 2).split('\n');
      lines.forEach(l => {
        appendTerminalLine(`  ${l}`, 'success-code');
      });
      
      showNotification('NODE DECRYPTED', `Vault credentials decrypted: ${data.nodeName}`, 'success');
    } else {
      appendTerminalLine(`[FAILURE] Decryption pipeline rejected: ${data.message}`, 'error');
      showNotification('DECRYPTION BLOCKED', data.message || 'Incompatible session parameters.', 'warn');
    }
  } catch (error) {
    appendTerminalLine('[FAILURE] Cryptographic timeout. Node connection pipeline collapsed.', 'error');
  }
}

// 12. BREACH THREAT ATTACKS INTRUSION SIMULATOR
function triggerBreachSimulation() {
  showNotification('BREACH ATTEMPT DETECTED', 'Intrusion vector identified on Port 443. System filters engaged.', 'warn');
  
  const mockBreaches = [
    { type: 'BREACH', details: 'Root scanner probe blocked. Target: cryptographic memory array.' },
    { type: 'BREACH', details: 'DDOS burst identified from 192.148.91.43. Blackhole filter active.' },
    { type: 'BREACH', details: 'Holographic retina spoof check failed. Session token signature locked.' }
  ];

  const randomBreach = mockBreaches[Math.floor(Math.random() * mockBreaches.length)];

  // Inject threat log
  appendThreatLog({
    timestamp: new Date(),
    status: 'BREACH',
    eventType: randomBreach.type,
    details: randomBreach.details
  });

  // Dynamic visual sound/flash effect by blinking screen
  const mainCont = document.getElementById('main-container');
  mainCont.style.boxShadow = '0 0 100px rgba(255, 46, 154, 0.4)';
  setTimeout(() => {
    mainCont.style.boxShadow = 'none';
  }, 180);
}

// 13. SESSION TERMINATION (LOGOUT API)
async function handleLogout() {
  const token = activeSessionToken;
  
  // Clean up client-side token assets first
  activeSessionToken = null;
  sessionStorage.removeItem('token');
  localStorage.removeItem('token');

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/logout`, { 
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await res.json();

    if (data.success) {
      showNotification('SESSION CLOSED', 'Secure credentials flushed. Core shutter locked.', 'success');
      
      // Relock Dashboard Views
      document.getElementById('dashboard-lock').classList.remove('unlocked');
      document.getElementById('dashboard-unlocked').classList.remove('visible');
      currentOperator = null;

      // Reset logs and terminals
      document.getElementById('vault-decryption-feed').innerHTML = '<p class="terminal-line">[SYSTEM] Terminal initialized. Load decrypted database codes by selecting sectors above.</p>';
      
      const btns = ['btn-decrypt-blueprint', 'btn-decrypt-satellite', 'btn-decrypt-ledger'];
      btns.forEach(id => {
        document.getElementById(id).classList.remove('active');
      });

      // Clear Login Credentials fields
      document.getElementById('login-form').reset();
      document.getElementById('login-biometric-sig').value = '';
      document.getElementById('login-scanner-status').textContent = 'SCANNER OFFLINE - COMPUTE MANDATORY SCAN';
      document.getElementById('login-scanner-status').className = 'scanner-status';
      document.getElementById('login-scan-btn').textContent = 'TRIGGER IDENTITY SCAN';
      checkFormInputs('login');
    }
  } catch (error) {
    showNotification('LOGOUT ERROR', 'Failed to notify master token auth pool.', 'warn');
  }
}

// 14. TERMINAL LINE OUTPUT BUILDER
function appendTerminalLine(text, cssClass = '') {
  const feed = document.getElementById('vault-decryption-feed');
  const p = document.createElement('p');
  p.className = `terminal-line ${cssClass}`;
  
  // Format visual double spacing for high-tech code layout
  p.textContent = text;
  feed.appendChild(p);
  feed.scrollTop = feed.scrollHeight;
}

// 15. DYNAMIC CUSTOM SECURITY ALERTS TOASTS MANAGER
function showNotification(title, message, type = 'info') {
  const notif = document.getElementById('system-notification');
  const border = document.getElementById('notif-border');
  const titleDisp = document.getElementById('notif-title');
  const msgDisp = document.getElementById('notif-message');

  // Map theme badges
  border.className = 'notif-bar';
  if (type === 'warn') border.classList.add('warn');
  if (type === 'success') border.classList.add('success');

  titleDisp.textContent = title.toUpperCase();
  msgDisp.textContent = message;

  notif.classList.add('show');

  // Auto close notification toast after 4s
  setTimeout(() => {
    notif.classList.remove('show');
  }, 4000);
}
