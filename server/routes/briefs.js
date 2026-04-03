const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { generateCopy } = require('../services/mockAIService');

/**
 * POST /api/briefs/generate/copy
 * Calls the Mock AI Service with a 2-second simulated delay.
 * Returns structured JSON: headlines, body, CTA, channels, KPIs.
 */
router.post('/generate/copy', authenticate, async (req, res, next) => {
  try {
    const { brandName, industry, objective, targetAudience, tone, budget } = req.body;

    if (!brandName || !objective) {
      return res.status(400).json({ error: 'brandName and objective are required.' });
    }

    const result = await generateCopy({ brandName, industry, objective, targetAudience, tone, budget });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
