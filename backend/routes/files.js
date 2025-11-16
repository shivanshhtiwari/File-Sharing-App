const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const File = require('../models/File');
const {
  getUploadURL,
  listFiles,
  getDownloadURL,
  getFileDetails,
  deleteFile,
  getFileStats,
  validateUploadRequest
} = require('../controllers/fileController');

/**
 * File Routes
 * Handles file upload, download, and management operations
 */

/**
 * POST /api/files/upload-request
 * Generate pre-signed URL for file upload
 * Protected route - only uploaders can access
 */
router.post('/upload-request', 
  authenticateToken, 
  authorizeRoles(['uploader']), 
  validateUploadRequest, 
  getUploadURL
);

/**
 * GET /api/files
 * List all files with pagination and filtering
 * Protected route - both uploaders and downloaders can access
 */
router.get('/', authenticateToken, listFiles);

/**
 * GET /api/files/download/:id
 * Generate pre-signed URL for file download
 * Protected route - both uploaders and downloaders can access
 */
router.get('/download/:id', authenticateToken, getDownloadURL);

/**
 * GET /api/files/stats/overview
 * Get file statistics
 * Protected route - authenticated users can access
 */
router.get('/stats/overview', authenticateToken, getFileStats);

/**
 * GET /api/files/my-uploads
 * List files uploaded by the current user
 * Protected route - only uploaders can access
 */
router.get('/my-uploads', 
  authenticateToken, 
  authorizeRoles(['uploader']), 
  async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const files = await File.find({ 
        uploaderId: req.user.userId, 
        isActive: true 
      })
      .sort({ uploadedAt: -1 })
      .skip(skip)
      .limit(limit);

      const totalFiles = await File.countDocuments({ 
        uploaderId: req.user.userId, 
        isActive: true 
      });

      const formattedFiles = files.map(file => ({
        fileId: file.fileId,
        filename: file.filename,
        fileType: file.fileType,
        size: file.size,
        sizeFormatted: file.sizeFormatted,
        uploadedAt: file.uploadedAt,
        downloadCount: file.downloadCount
      }));

      res.status(200).json({
        success: true,
        files: formattedFiles,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalFiles / limit),
          totalFiles,
          limit,
          hasNext: page < Math.ceil(totalFiles / limit),
          hasPrev: page > 1
        }
      });

    } catch (error) {
      console.error('Get My Uploads Error:', error);
      res.status(500).json({
        error: 'Failed to retrieve your uploads',
        message: 'Unable to retrieve your uploaded files. Please try again.'
      });
    }
  }
);

/**
 * GET /api/files/search
 * Search files by filename
 * Protected route - authenticated users can access
 */
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { q: query, page = 1, limit = 10 } = req.query;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        error: 'Search query required',
        message: 'Please provide a search query.'
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const files = await File.find({
      filename: { $regex: query, $options: 'i' },
      isActive: true
    })
    .populate('uploaderId', 'email role')
    .sort({ uploadedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    const totalFiles = await File.countDocuments({
      filename: { $regex: query, $options: 'i' },
      isActive: true
    });

    const formattedFiles = files.map(file => ({
      fileId: file.fileId,
      filename: file.filename,
      fileType: file.fileType,
      size: file.size,
      sizeFormatted: file.sizeFormatted,
      uploadedAt: file.uploadedAt,
      downloadCount: file.downloadCount,
      uploader: {
        email: file.uploaderId?.email,
        role: file.uploaderId?.role
      }
    }));

    res.status(200).json({
      success: true,
      query,
      files: formattedFiles,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalFiles / parseInt(limit)),
        totalFiles,
        limit: parseInt(limit),
        hasNext: parseInt(page) < Math.ceil(totalFiles / parseInt(limit)),
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Search Files Error:', error);
    res.status(500).json({
      error: 'Search failed',
      message: 'Unable to search files. Please try again.'
    });
  }
});

/**
 * GET /api/files/:id
 * Get detailed information about a specific file
 * Protected route - both uploaders and downloaders can access
 */
router.get('/:id', authenticateToken, getFileDetails);

/**
 * DELETE /api/files/:id
 * Delete a file (soft delete)
 * Protected route - only uploaders can delete their own files
 */
router.delete('/:id', authenticateToken, authorizeRoles(['uploader']), deleteFile);

module.exports = router;
