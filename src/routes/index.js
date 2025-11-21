const express = require('express');
const router = express.Router();
const path = require('path');
const {
  createLink,
  getLinks,
  getLinkStats,
  deleteLink,
  redirectLink
} = require('../controllers/linkController');

// API Routes
router.post('/api/links', createLink);
router.get('/api/links', getLinks);
router.get('/api/links/:code', getLinkStats);
router.delete('/api/links/:code', deleteLink);

// Page Routes
router.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../views/index.html'));
});

router.get('/code/:code', (req, res) => {
  res.sendFile(path.join(__dirname, '../views/stats.html'));
});

router.get('/healthz', (req, res) => {
  res.json({ ok: true, version: '1.0' });
});

// Redirect Route (Must be last to avoid conflicts)
router.get('/:code', redirectLink);

module.exports = router;
