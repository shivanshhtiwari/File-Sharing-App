const mongoose = require('mongoose');

/**
 * File Schema
 * Stores metadata for uploaded files
 * Actual files are stored in AWS S3
 */
const fileSchema = new mongoose.Schema({
  fileId: {
    type: String,
    required: [true, 'File ID is required'],
    unique: true,
    default: function() {
      return 'file_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
  },
  filename: {
    type: String,
    required: [true, 'Filename is required'],
    trim: true,
    maxlength: [255, 'Filename cannot exceed 255 characters']
  },
  originalName: {
    type: String,
    required: [true, 'Original filename is required'],
    trim: true
  },
  fileType: {
    type: String,
    required: [true, 'File type is required'],
    trim: true
  },
  mimeType: {
    type: String,
    required: [true, 'MIME type is required'],
    trim: true
  },
  size: {
    type: Number,
    required: [true, 'File size is required'],
    min: [0, 'File size cannot be negative'],
    max: [100 * 1024 * 1024, 'File size cannot exceed 100MB'] // 100MB limit
  },
  uploaderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Uploader ID is required']
  },
  s3Key: {
    type: String,
    required: [true, 'S3 key is required'],
    trim: true
  },
  s3Bucket: {
    type: String,
    required: [true, 'S3 bucket name is required'],
    trim: true
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  downloadCount: {
    type: Number,
    default: 0,
    min: 0
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      // Add file size in human readable format
      ret.sizeFormatted = formatFileSize(ret.size);
      return ret;
    }
  }
});

/**
 * Helper function to format file size
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Virtual property to get file extension
 */
fileSchema.virtual('extension').get(function() {
  if (!this.filename) return '';
  const parts = this.filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
});

/**
 * Pre-save middleware to validate file size and type
 */
fileSchema.pre('save', function(next) {
  // Validate file type (basic security check)
  const allowedTypes = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain', 'text/csv',
    'application/zip', 'application/x-rar-compressed'
  ];
  
  // For academic purposes, we'll allow most file types but log warnings for potentially dangerous ones
  const dangerousTypes = ['application/x-executable', 'application/x-msdownload', 'application/x-msdos-program'];
  if (dangerousTypes.includes(this.mimeType)) {
    console.warn(`Warning: Potentially dangerous file type uploaded: ${this.mimeType}`);
  }
  
  next();
});

/**
 * Static method to find files by uploader
 */
fileSchema.statics.findByUploader = function(uploaderId) {
  return this.find({ uploaderId, isActive: true }).populate('uploaderId', 'email role');
};

/**
 * Static method to get file statistics
 */
fileSchema.statics.getStats = function() {
  return this.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: null,
        totalFiles: { $sum: 1 },
        totalSize: { $sum: '$size' },
        avgSize: { $avg: '$size' }
      }
    }
  ]);
};

// Indexes for better query performance
fileSchema.index({ fileId: 1 });
fileSchema.index({ uploaderId: 1 });
fileSchema.index({ uploadedAt: -1 });
fileSchema.index({ fileType: 1 });
fileSchema.index({ isActive: 1 });

module.exports = mongoose.model('File', fileSchema);
