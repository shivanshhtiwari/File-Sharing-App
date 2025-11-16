const { S3Client } = require('@aws-sdk/client-s3');

/**
 * AWS S3 Configuration
 * Sets up the S3 client with credentials and region
 */

// Create S3 client instance
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

// S3 bucket name from environment variables
const S3_BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

// S3 configuration object
const s3Config = {
  bucket: S3_BUCKET_NAME,
  region: process.env.AWS_REGION || 'us-east-1',
  // Allowed file types for upload
  allowedMimeTypes: [
    'image/jpeg',
    'image/png', 
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv',
    'application/zip',
    'application/x-rar-compressed'
  ],
  // Maximum file size (100MB)
  maxFileSize: 100 * 1024 * 1024,
  // URL expiration time for pre-signed URLs (15 minutes)
  urlExpirationTime: 15 * 60
};

// Validate required S3 configuration
const validateS3Config = () => {
  const requiredEnvVars = [
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_S3_BUCKET_NAME'
  ];

  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

  if (missingVars.length > 0) {
    console.error('Missing required AWS environment variables:', missingVars);
    console.error('Please set the following environment variables:');
    missingVars.forEach(varName => console.error(`- ${varName}`));
    return false;
  }

  return true;
};

module.exports = {
  s3Client,
  s3Config,
  validateS3Config
};
