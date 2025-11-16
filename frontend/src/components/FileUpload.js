import React, { useState, useRef } from 'react';

const FileUpload = ({ onFileUpload, disabled = false }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [validationError, setValidationError] = useState('');
  const fileInputRef = useRef(null);

  // Allowed file types and max size (100MB)
  const ALLOWED_TYPES = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/pdf', 'text/plain', 'text/csv',
    'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/zip', 'application/x-zip-compressed',
    'video/mp4', 'video/quicktime', 'audio/mpeg', 'audio/wav'
  ];
  const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

  const validateFile = (file) => {
    // Check file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      setValidationError('File type not supported. Please upload images, documents, videos, or audio files.');
      return false;
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      setValidationError('File size exceeds 100MB limit.');
      return false;
    }

    setValidationError('');
    return true;
  };

  const handleFileSelect = (file) => {
    if (!validateFile(file)) {
      return;
    }

    setSelectedFile(file);
    setValidationError('');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleUpload = () => {
    if (!selectedFile) {
      setValidationError('Please select a file to upload.');
      return;
    }

    if (!validateFile(selectedFile)) {
      return;
    }

    onFileUpload(selectedFile);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setValidationError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileName) => {
    const extension = fileName.split('.').pop().toLowerCase();
    const iconMap = {
      // Images
      jpg: '🖼️', jpeg: '🖼️', png: '🖼️', gif: '🖼️', webp: '🖼️',
      // Documents
      pdf: '📄', doc: '📝', docx: '📝', txt: '📄', csv: '📊',
      // Spreadsheets
      xls: '📊', xlsx: '📊',
      // Archives
      zip: '🗜️',
      // Videos
      mp4: '🎥', mov: '🎥',
      // Audio
      mp3: '🎵', wav: '🎵'
    };
    return iconMap[extension] || '📎';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload File</h3>
      
      {/* File Upload Area */}
      <div
        className={`upload-area ${isDragging ? 'drag-over' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileInputChange}
          disabled={disabled}
          className="hidden"
          accept={ALLOWED_TYPES.join(',')}
        />
        
        <div className="text-center">
          <div className="text-gray-400 text-5xl mb-4">
            {selectedFile ? getFileIcon(selectedFile.name) : '📤'}
          </div>
          
          {selectedFile ? (
            <div>
              <p className="text-gray-900 font-medium mb-2">{selectedFile.name}</p>
              <p className="text-gray-600 text-sm mb-4">
                {formatFileSize(selectedFile.size)}
              </p>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUpload();
                  }}
                  disabled={disabled}
                  className="btn btn-primary"
                >
                  Upload
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCancel();
                  }}
                  disabled={disabled}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-gray-900 font-medium mb-2">
                Drag and drop your file here, or click to browse
              </p>
              <p className="text-gray-600 text-sm">
                Maximum file size: 100MB
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Validation Error */}
      {validationError && (
        <div className="mt-4 alert alert-error">
          {validationError}
        </div>
      )}

      {/* Supported File Types */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-sm font-medium text-gray-700 mb-2">Supported file types:</p>
        <div className="text-xs text-gray-600 grid grid-cols-2 gap-1">
          <div>• Images (JPG, PNG, GIF, WebP)</div>
          <div>• Documents (PDF, DOC, DOCX, TXT)</div>
          <div>• Spreadsheets (XLS, XLSX, CSV)</div>
          <div>• Archives (ZIP)</div>
          <div>• Videos (MP4, MOV)</div>
          <div>• Audio (MP3, WAV)</div>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
