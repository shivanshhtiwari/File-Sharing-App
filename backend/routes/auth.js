const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  signup,
  login,
  getProfile,
  logout,
  validateSignup,
  validateLogin
} = require('../controllers/authController');

/**
 * Authentication Routes
 * Handles user registration, login, and profile management
 */

/**
 * POST /api/auth/signup
 * Register a new user
 * Public route
 */
router.post('/signup', validateSignup, signup);

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 * Public route
 */
router.post('/login', validateLogin, login);

/**
 * GET /api/auth/profile
 * Get current user profile
 * Protected route - requires authentication
 */
router.get('/profile', authenticateToken, getProfile);

/**
 * POST /api/auth/logout
 * Logout user (client-side token removal)
 * Protected route - requires authentication
 */
router.post('/logout', authenticateToken, logout);

/**
 * GET /api/auth/verify
 * Verify JWT token validity
 * Protected route - used by frontend to check authentication status
 */
router.get('/verify', authenticateToken, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Token is valid',
    user: req.user
  });
});

module.exports = router;
