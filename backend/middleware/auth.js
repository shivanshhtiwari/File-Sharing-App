const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * JWT Authentication Middleware
 * Verifies JWT tokens and attaches user information to the request object
 */

/**
 * Generate JWT Token
 * @param {string} userId - User ID
 * @param {string} role - User role (uploader/downloader)
 * @returns {string} JWT token
 */
const generateToken = (userId, role) => {
  return jwt.sign(
    { 
      userId, 
      role,
      iat: Math.floor(Date.now() / 1000) // Issued at time
    },
    process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      issuer: 'file-sharing-app',
      audience: 'file-sharing-users'
    }
  );
};

/**
 * Verify JWT Token Middleware
 * Protects routes by verifying JWT tokens
 */
const authenticateToken = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'No token provided. Please login to continue.'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');

    // Find user and verify they exist and are active
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({
        error: 'Invalid token',
        message: 'User not found or account deactivated.'
      });
    }

    // Attach user information to request object
    req.user = {
      userId: user._id,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    console.error('JWT Verification Error:', error.message);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expired',
        message: 'Your session has expired. Please login again.'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Invalid token',
        message: 'Invalid authentication token.'
      });
    }

    return res.status(500).json({
      error: 'Authentication error',
      message: 'Failed to authenticate user.'
    });
  }
};

/**
 * Role-based Access Control Middleware
 * Restricts access based on user roles
 * @param {string[]} allowedRoles - Array of allowed roles
 */
const authorizeRoles = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please login to access this resource.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Access denied',
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}. Current role: ${req.user.role}`
      });
    }

    next();
  };
};

/**
 * Optional: Refresh Token Middleware
 * Can be used to implement token refresh functionality
 */
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(401).json({
        error: 'Refresh token required',
        message: 'Refresh token is required to generate new access token.'
      });
    }

    // Verify refresh token (you might use a different secret for refresh tokens)
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({
        error: 'Invalid refresh token',
        message: 'User not found or account deactivated.'
      });
    }

    // Generate new access token
    const newToken = generateToken(user._id, user.role);
    
    res.json({
      token: newToken,
      user: {
        userId: user._id,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Token Refresh Error:', error.message);
    return res.status(401).json({
      error: 'Invalid refresh token',
      message: 'Failed to refresh token.'
    });
  }
};

module.exports = {
  generateToken,
  authenticateToken,
  authorizeRoles,
  refreshToken
};
