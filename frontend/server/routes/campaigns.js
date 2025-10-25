const express = require('express');
const router = express.Router();
const vicidialApi = require('../services/vicidialApi');

/**
 * GET /api/campaigns
 * Get all campaigns or a specific campaign
 */
router.get('/', async (req, res) => {
  try {
    const { campaign_id } = req.query;

    const result = await vicidialApi.getCampaigns({
      campaign_id: campaign_id || '',
    });

    if (result.success) {
      const parsed = vicidialApi.parseResponse(result.data);
      res.json({
        success: true,
        data: parsed,
        raw: result.data,
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.data,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/campaigns/:campaign_id/hopper
 * Get hopper list for a campaign
 */
router.get('/:campaign_id/hopper', async (req, res) => {
  try {
    const { campaign_id } = req.params;

    const result = await vicidialApi.getHopperList({
      campaign_id,
    });

    if (result.success) {
      const parsed = vicidialApi.parseResponse(result.data);
      res.json({
        success: true,
        data: parsed,
        raw: result.data,
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.data,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
