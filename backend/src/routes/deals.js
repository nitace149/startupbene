const express = require('express');
const router = express.Router();
const { getDeals, getDealById } = require('../controllers/dealController');

// Both endpoints are public – no auth required to browse deals
router.get('/', getDeals);
router.get('/:dealId', getDealById);

module.exports = router;
