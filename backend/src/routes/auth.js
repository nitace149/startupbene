const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { register, login, getMe, verifyAccount } = require('../controllers/authController');

// Public
router.post('/register', register);
router.post('/login', login);

// Protected
router.get('/me', protect, getMe);
router.post('/verify', protect, verifyAccount);

module.exports = router;
