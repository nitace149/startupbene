const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { claimDeal, getMyClaims } = require('../controllers/claimController');

// All claim routes require authentication
router.post('/', protect, claimDeal);
router.get('/me', protect, getMyClaims);

module.exports = router;
