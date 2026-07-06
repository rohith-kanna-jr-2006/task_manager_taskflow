const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  logoutUser,
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
} = require('../controllers/authController');

const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { sanitizeInput } = require('../middleware/sanitize');
const {
  validateRegister,
  validateLogin,
  validateProfileUpdate,
  validateChangePassword,
} = require('../validators/authValidator');

// Public routes with stricter rate limiting and sanitization
router.post('/register', authLimiter, sanitizeInput, validateRegister, registerUser);
router.post('/login', authLimiter, sanitizeInput, validateLogin, loginUser);
router.post('/logout', logoutUser);

// Protected routes (require authorization token)
router.get('/profile', protect, getProfile);
router.put('/profile', protect, sanitizeInput, validateProfileUpdate, updateProfile);
router.put('/change-password', protect, sanitizeInput, validateChangePassword, changePassword);
router.delete('/delete-account', protect, deleteAccount);

module.exports = router;
