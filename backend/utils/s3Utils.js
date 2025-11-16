const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { s3Client, s3Config } = require('../config/s3');
const crypto = require('crypto');

/**
 * AWS S3 Utility Functions
 * Handles S3 operations: upload, download, and URL generation
 */

/**
 * Generate a unique S3 key for file upload
 * @param {string} originalName - Original filename
 * @param {string} userId - User ID who is uploading
 * @returns {string} Unique S3 key
 */
const generateS3Key = (originalName, userId) => {
  const timestamp = Date.now();
  const randomString = crypto.randomBytes(8).toString('hex');
  const sanitizedFilename = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
  return `uploads/${userId}/${timestamp}_${randomString}_${sanitizedFilename}`;
};

/**
 * Generate pre-signed URL for file upload
 * @param {string} s3Key - S3 object key
 * @param {string} contentType - File MIME type
 * @param {number} fileSize - File size in bytes
 * @returns {Promise<Object>} Pre-signed upload URL and metadata
 */
const generateUploadURL = async (s3Key, contentType, fileSize) => {
  try {
    // Validate file type
    if (!s3Config.allowedMimeTypes.includes(contentType)) {
      throw new Error(`File type ${contentType} is not allowed`);
    }

    // Validate file size
    if (fileSize > s3Config.maxFileSize) {
      throw new Error(`File size exceeds maximum limit of ${s3Config.maxFileSize / (1024 * 1024)}MB`);
    }

    // Create PutObject command
    const command = new PutObjectCommand({
      Bucket: s3Config.bucket,
      Key: s3Key,
      ContentType: contentType,
      ContentLength: fileSize,
      // Add metadata for better file management
      Metadata: {
        uploadedAt: new Date().toISOString(),
        originalName: s3Key.split('/').pop()
      }
    });

    // Generate pre-signed URL
    const uploadURL = await getSignedUrl(s3Client, command, {
      expiresIn: s3Config.urlExpirationTime
    });

    return {
      uploadURL,
      s3Key,
      bucket: s3Config.bucket,
      expiresIn: s3Config.urlExpirationTime
    };

  } catch (error) {
    console.error('Error generating upload URL:', error);
    throw new Error(`Failed to generate upload URL: ${error.message}`);
  }
};

/**
 * Generate pre-signed URL for file download
 * @param {string} s3Key - S3 object key
 * @returns {Promise<string>} Pre-signed download URL
 */
const generateDownloadURL = async (s3Key) => {
  try {
    // Create GetObject command
    const command = new GetObjectCommand({
      Bucket: s3Config.bucket,
      Key: s3Key,
      // Set content disposition to force download
      ResponseContentDisposition: 'attachment'
    });

    // Generate pre-signed URL
    const downloadURL = await getSignedUrl(s3Client, command, {
      expiresIn: s3Config.urlExpirationTime
    });

    return downloadURL;

  } catch (error) {
    console.error('Error generating download URL:', error);
    throw new Error(`Failed to generate download URL: ${error.message}`);
  }
};

/**
 * Delete file from S3
 * @param {string} s3Key - S3 object key
 * @returns {Promise<boolean>} True if deletion successful
 */
const deleteFileFromS3 = async (s3Key) => {
  try {
    // Create DeleteObject command
    const command = new DeleteObjectCommand({
      Bucket: s3Config.bucket,
      Key: s3Key
    });

    // Execute delete command
    await s3Client.send(command);
    
    console.log(`Successfully deleted file from S3: ${s3Key}`);
    return true;

  } catch (error) {
    console.error('Error deleting file from S3:', error);
    throw new Error(`Failed to delete file from S3: ${error.message}`);
  }
};

/**
 * Check if file exists in S3
 * @param {string} s3Key - S3 object key
 * @returns {Promise<boolean>} True if file exists
 */
const checkFileExists = async (s3Key) => {
  try {
    const command = new GetObjectCommand({
      Bucket: s3Config.bucket,
      Key: s3Key
    });

    await s3Client.send(command);
    return true;

  } catch (error) {
    if (error.name === 'NoSuchKey') {
      return false;
    }
    throw error;
  }
};

/**
 * Get file metadata from S3
 * @param {string} s3Key - S3 object key
 * @returns {Promise<Object>} File metadata
 */
const getFileMetadata = async (s3Key) => {
  try {
    const command = new GetObjectCommand({
      Bucket: s3Config.bucket,
      Key: s3Key
    });

    const response = await s3Client.send(command);
    
    return {
      contentType: response.ContentType,
      contentLength: response.ContentLength,
      lastModified: response.LastModified,
      metadata: response.Metadata
    };

  } catch (error) {
    console.error('Error getting file metadata:', error);
    throw new Error(`Failed to get file metadata: ${error.message}`);
  }
};

/**
 * Validate file before upload
 * @param {Object} file - File object
 * @returns {Object} Validation result
 */
const validateFile = (file) => {
  const errors = [];

  // Check file type
  if (!s3Config.allowedMimeTypes.includes(file.mimeType)) {
    errors.push(`File type ${file.mimeType} is not allowed`);
  }

  // Check file size
  if (file.size > s3Config.maxFileSize) {
    errors.push(`File size exceeds maximum limit of ${s3Config.maxFileSize / (1024 * 1024)}MB`);
  }

  // Check filename
  if (!file.filename || file.filename.trim().length === 0) {
    errors.push('Filename is required');
  }

  // Check filename length
  if (file.filename.length > 255) {
    errors.push('Filename cannot exceed 255 characters');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  generateS3Key,
  generateUploadURL,
  generateDownloadURL,
  deleteFileFromS3,
  checkFileExists,
  getFileMetadata,
  validateFile
};
