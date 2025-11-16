const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

/**
 * Authentication Controller
 * Handles user registration, login, and token management
 */

/**
 * User Registration (Signup)
 * Creates a new user account with email, password, and role
 */
const signup = async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'Please check your input and try again.',
        details: errors.array()
      });
    }

    const { email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        error: 'User already exists',
        message: 'An account with this email already exists. Please login instead.'
      });
    }

    // Create new user
    const user = new User({
      email: email.toLowerCase(),
      password,
      role
    });

    await user.save();

    // Generate JWT token
    const token = generateToken(user._id, user.role);

    // Return user data (without password) and token
    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        userId: user._id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('Signup Error:', error);
    res.status(500).json({
      error: 'Registration failed',
      message: 'Failed to create account. Please try again later.'
    });
  }
};

/**
 * User Login
 * Authenticates user and returns JWT token
 */
const login = async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'Please check your input and try again.',
        details: errors.array()
      });
    }

    const { email, password } = req.body;

    // Find user by email (include password field for comparison)
    const user = await User.findByEmailWithPassword(email.toLowerCase());
    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect.'
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(401).json({
        error: 'Account deactivated',
        message: 'Your account has been deactivated. Please contact support.'
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect.'
      });
    }

    // Generate JWT token
    const token = generateToken(user._id, user.role);

    // Update last login time (optional)
    user.lastLoginAt = new Date();
    await user.save();

    // Return user data (without password) and token
    res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        userId: user._id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({
      error: 'Login failed',
      message: 'Failed to authenticate. Please try again later.'
    });
  }
};

/**
 * Get Current User Profile
 * Returns authenticated user's profile information
 */
const getProfile = async (req, res) => {
  try {
    // User is already attached to req.user by authentication middleware
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User profile not found.'
      });
    }

    res.status(200).json({
      success: true,
      user: {
        userId: user._id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        isActive: user.isActive
      }
    });

  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({
      error: 'Failed to fetch profile',
      message: 'Unable to retrieve user profile.'
    });
  }
};

/**
 * Logout (Client-side token removal)
 * In a JWT-based system, logout is typically handled on the client side
 * by removing the token from storage
 */
const logout = (req, res) => {
  // In a real-world scenario, you might want to implement token blacklisting
  // For this academic project, we'll just return a success message
  res.status(200).json({
    success: true,
    message: 'Logout successful. Please remove the token from client storage.'
  });
};

// Validation middleware
const validateSignup = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('role')
    .isIn(['uploader', 'downloader'])
    .withMessage('Role must be either "uploader" or "downloader"')
];

const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

module.exports = {
  signup,
  login,
  getProfile,
  logout,
  validateSignup,
  validateLogin
};
