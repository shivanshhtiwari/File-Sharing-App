const { body, validationResult } = require('express-validator');
const File = require('../models/File');
const {
  generateS3Key,
  generateUploadURL,
  generateDownloadURL,
  validateFile
} = require('../utils/s3Utils');

/**
 * File Controller
 * Handles file upload, download, and management operations
 */

/**
 * Generate pre-signed upload URL
 * Allows frontend to upload files directly to S3
 */
const getUploadURL = async (req, res) => {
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

    const { filename, fileType, mimeType, size } = req.body;

    // Create file object for validation
    const fileToValidate = {
      filename,
      mimeType,
      size
    };

    // Validate file
    const validation = validateFile(fileToValidate);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'File validation failed',
        message: 'File does not meet requirements.',
        details: validation.errors
      });
    }

    // Generate unique S3 key
    const s3Key = generateS3Key(filename, req.user.userId);

    // Generate pre-signed upload URL
    const uploadData = await generateUploadURL(s3Key, mimeType, size);

    // Create file metadata record in MongoDB
    const file = new File({
      filename,
      originalName: filename,
      fileType,
      mimeType,
      size,
      uploaderId: req.user.userId,
      s3Key,
      s3Bucket: uploadData.bucket
    });

    await file.save();

    res.status(200).json({
      success: true,
      message: 'Upload URL generated successfully',
      file: {
        fileId: file.fileId,
        filename: file.filename,
        fileType: file.fileType,
        size: file.size,
        uploadURL: uploadData.uploadURL,
        expiresIn: uploadData.expiresIn
      }
    });

  } catch (error) {
    console.error('Get Upload URL Error:', error);
    res.status(500).json({
      error: 'Failed to generate upload URL',
      message: error.message || 'Unable to generate upload URL. Please try again.'
    });
  }
};

/**
 * List all files
 * Returns list of files with pagination and filtering
 */
const listFiles = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const fileType = req.query.fileType;
    const search = req.query.search;

    // Build query
    let query = { isActive: true };

    // Filter by file type if specified
    if (fileType) {
      query.fileType = fileType;
    }

    // Search by filename if specified
    if (search) {
      query.filename = { $regex: search, $options: 'i' };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query with pagination
    const files = await File.find(query)
      .populate('uploaderId', 'email role')
      .sort({ uploadedAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count for pagination
    const totalFiles = await File.countDocuments(query);

    // Format response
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
    console.error('List Files Error:', error);
    res.status(500).json({
      error: 'Failed to list files',
      message: 'Unable to retrieve file list. Please try again.'
    });
  }
};

/**
 * Get download URL for a specific file
 */
const getDownloadURL = async (req, res) => {
  try {
    const { id } = req.params;

    // Find file by ID
    const file = await File.findOne({ fileId: id, isActive: true });
    
    if (!file) {
      return res.status(404).json({
        error: 'File not found',
        message: 'The requested file does not exist or has been deleted.'
      });
    }

    try {
      // Generate pre-signed download URL
      const downloadURL = await generateDownloadURL(file.s3Key);

      // Increment download count
      file.downloadCount += 1;
      await file.save();

      res.status(200).json({
        success: true,
        message: 'Download URL generated successfully',
        file: {
          fileId: file.fileId,
          filename: file.filename,
          fileType: file.fileType,
          size: file.size,
          downloadURL,
          expiresIn: 15 * 60 // 15 minutes
        }
      });

    } catch (s3Error) {
      console.error('S3 Download URL Error:', s3Error);
      
      // If S3 file doesn't exist, mark file as inactive
      if (s3Error.message.includes('NoSuchKey')) {
        file.isActive = false;
        await file.save();
        
        return res.status(404).json({
          error: 'File not found in storage',
          message: 'The file exists in our database but not in storage. Please contact support.'
        });
      }
      
      throw s3Error;
    }

  } catch (error) {
    console.error('Get Download URL Error:', error);
    res.status(500).json({
      error: 'Failed to generate download URL',
      message: error.message || 'Unable to generate download URL. Please try again.'
    });
  }
};

/**
 * Get file details
 * Returns detailed information about a specific file
 */
const getFileDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Find file by ID
    const file = await File.findOne({ fileId: id, isActive: true })
      .populate('uploaderId', 'email role createdAt');

    if (!file) {
      return res.status(404).json({
        error: 'File not found',
        message: 'The requested file does not exist or has been deleted.'
      });
    }

    res.status(200).json({
      success: true,
      file: {
        fileId: file.fileId,
        filename: file.filename,
        originalName: file.originalName,
        fileType: file.fileType,
        mimeType: file.mimeType,
        size: file.size,
        sizeFormatted: file.sizeFormatted,
        uploadedAt: file.uploadedAt,
        downloadCount: file.downloadCount,
        description: file.description,
        uploader: {
          email: file.uploaderId?.email,
          role: file.uploaderId?.role,
          createdAt: file.uploaderId?.createdAt
        }
      }
    });

  } catch (error) {
    console.error('Get File Details Error:', error);
    res.status(500).json({
      error: 'Failed to get file details',
      message: 'Unable to retrieve file details. Please try again.'
    });
  }
};

/**
 * Delete file
 * Deletes file from both S3 and MongoDB
 */
const deleteFile = async (req, res) => {
  try {
    const { id } = req.params;

    // Find file by ID
    const file = await File.findOne({ fileId: id, isActive: true });

    if (!file) {
      return res.status(404).json({
        error: 'File not found',
        message: 'The requested file does not exist or has been deleted.'
      });
    }

    // Check if user is the uploader or an admin
    if (file.uploaderId.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You can only delete files that you uploaded.'
      });
    }

    // Delete file from S3 (in production, you might want to handle this asynchronously)
    try {
      const { deleteFileFromS3 } = require('../utils/s3Utils');
      await deleteFileFromS3(file.s3Key);
    } catch (s3Error) {
      console.error('S3 Deletion Error:', s3Error);
      // Continue with MongoDB deletion even if S3 deletion fails
    }

    // Mark file as inactive in MongoDB (soft delete)
    file.isActive = false;
    await file.save();

    res.status(200).json({
      success: true,
      message: 'File deleted successfully'
    });

  } catch (error) {
    console.error('Delete File Error:', error);
    res.status(500).json({
      error: 'Failed to delete file',
      message: 'Unable to delete file. Please try again.'
    });
  }
};

/**
 * Get file statistics
 * Returns statistics about uploaded files
 */
const getFileStats = async (req, res) => {
  try {
    // Get overall statistics
    const stats = await File.getStats();
    
    // Get user-specific statistics (for uploaders)
    let userStats = null;
    if (req.user.role === 'uploader') {
      userStats = await File.aggregate([
        { $match: { uploaderId: req.user.userId, isActive: true } },
        {
          $group: {
            _id: null,
            totalFiles: { $sum: 1 },
            totalSize: { $sum: '$size' },
            avgSize: { $avg: '$size' },
            totalDownloads: { $sum: '$downloadCount' }
          }
        }
      ]);
    }

    res.status(200).json({
      success: true,
      stats: {
        overall: stats[0] || { totalFiles: 0, totalSize: 0, avgSize: 0 },
        user: userStats?.[0] || { totalFiles: 0, totalSize: 0, avgSize: 0, totalDownloads: 0 }
      }
    });

  } catch (error) {
    console.error('Get File Stats Error:', error);
    res.status(500).json({
      error: 'Failed to get file statistics',
      message: 'Unable to retrieve file statistics. Please try again.'
    });
  }
};

// Validation middleware
const validateUploadRequest = [
  body('filename')
    .trim()
    .notEmpty()
    .withMessage('Filename is required')
    .isLength({ max: 255 })
    .withMessage('Filename cannot exceed 255 characters'),
  body('fileType')
    .trim()
    .notEmpty()
    .withMessage('File type is required'),
  body('mimeType')
    .trim()
    .notEmpty()
    .withMessage('MIME type is required'),
  body('size')
    .isNumeric()
    .withMessage('File size must be a number')
    .isInt({ min: 1 })
    .withMessage('File size must be greater than 0')
];

module.exports = {
  getUploadURL,
  listFiles,
  getDownloadURL,
  getFileDetails,
  deleteFile,
  getFileStats,
  validateUploadRequest
};
