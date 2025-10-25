const express = require('express');
const router = express.Router();
const vicidialApi = require('../services/vicidialApi');
const crypto = require('crypto');

// Generate ephemeral RSA keypair for client-side encryption
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

// GET /api/auth/pubkey - expose public key for encryption
router.get('/pubkey', (req, res) => {
  return res.json({ success: true, publicKey });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { agent_user, password, agent_user_enc, password_enc } = req.body;

  if (!agent_user && !agent_user_enc) {
    return res.status(400).json({ success: false, error: 'agent_user is required' });
  }

  if (!password && !password_enc) {
    return res.status(400).json({ success: false, error: 'password is required' });
  }

  // Decrypt if encrypted payload is provided
  let agentUser = agent_user || null;
  let passwordPlain = password || null;

  try {
    if (agent_user_enc) {
      const decUserBuf = crypto.privateDecrypt(
        { key: privateKey, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
        Buffer.from(agent_user_enc, 'base64')
      );
      agentUser = decUserBuf.toString('utf8');
    }
    if (password_enc) {
      const decPassBuf = crypto.privateDecrypt(
        { key: privateKey, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
        Buffer.from(password_enc, 'base64')
      );
      passwordPlain = decPassBuf.toString('utf8');
    }
  } catch (e) {
    console.error('[Auth] Decryption failed:', e);
    return res.status(400).json({ success: false, error: 'Decryption failed' });
  }

  try {
    // 1) USER DETAILS (info básica)
    const details = await vicidialApi.request({
      function: 'user_details',
      agent_user: agentUser,
      stage: 'pipe',
      header: 'YES',
      user: agentUser,
      pass: passwordPlain,
    });

    if (!details.success) {
      return res.status(401).json({ success: false, error: details.data || 'Invalid credentials or user not found' });
    }

    const parsedDetails = vicidialApi.parseResponse(details.data);
    const user = parsedDetails && parsedDetails.length ? parsedDetails[0] : null;

    // 2) CAMPAIGNS & INGROUPS (permisos de acceso)
    const campaignsRes = await vicidialApi.request({
      function: 'agent_campaigns',
      agent_user: agentUser,
      stage: 'pipe',
      header: 'YES',
      user: agentUser,
      pass: passwordPlain,
    });

    let campaigns = [];
    let ingroups = [];

    if (campaignsRes.success) {
      const parsed = vicidialApi.parseResponse(campaignsRes.data);
      if (parsed && parsed.length) {
        const row = parsed[0];
        const campaignStr = row.allowed_campaigns_list || '';
        const ingroupStr = row.allowed_ingroups_list || '';
        campaigns = campaignStr ? campaignStr.split('-').filter(Boolean) : [];
        ingroups = ingroupStr ? ingroupStr.split('-').filter(Boolean) : [];
      }
    }

    // 3) AGENT STATUS (sesión actual, IP, estado en tiempo real)
    let agentStatus = null;
    let agentStatusError = null;
    const agentStatusRes = await vicidialApi.request({
      function: 'agent_status',
      agent_user: agentUser,
      stage: 'pipe',
      header: 'YES',
      include_ip: 'YES',
      user: agentUser,
      pass: passwordPlain,
    });
    if (agentStatusRes.success) {
      const parsed = vicidialApi.parseResponse(agentStatusRes.data);
      agentStatus = parsed && parsed.length ? parsed[0] : null;
    } else {
      agentStatusError = agentStatusRes.data || 'AGENT_STATUS_UNAVAILABLE';
    }

    // 4) LOGGED IN AGENTS (si el agente está logueado en alguna campaña)
    let loggedInAgent = null;
    const loggedRes = await vicidialApi.request({
      function: 'logged_in_agents',
      show_sub_status: 'YES',
      stage: 'pipe',
      header: 'YES',
      user: agentUser,
      pass: passwordPlain,
    });
    if (loggedRes.success) {
      const parsed = vicidialApi.parseResponse(loggedRes.data);
      loggedInAgent = parsed.find((row) => row.user === agentUser) || null;
    }

    // Armar JSON completo de información del usuario
    const permissions = {
      user_group: user?.user_group || null,
      user_level: user?.user_level ? Number(user.user_level) : null,
      active: user?.active === 'Y',
      campaigns,
      ingroups,
    };

    const userInfo = {
      timestamp: new Date().toISOString(),
      agent_user: agentUser,
      user,
      permissions,
      agentStatus,
      agentStatusError,
      loggedInAgent,
    };

    // Print JSON en consola (sin contraseña)
    console.log('[Auth] User Info JSON:', JSON.stringify(userInfo, null, 2));

    return res.json({ success: true, ...userInfo });
  } catch (error) {
    console.error('[Auth] Login error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal server error' });
  }
});

module.exports = router;