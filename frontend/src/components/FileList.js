import React, { useState } from 'react';
import { fileAPI } from '../services/api';

const FileList = ({ files, onDelete, showUploader = true, showActions = false }) => {
  const [downloadingFile, setDownloadingFile] = useState(null);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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

  const handleDownload = async (fileId, fileName) => {
    setDownloadingFile(fileId);
    
    try {
      // Get download URL from backend
      const response = await fileAPI.getDownloadURL(fileId);
      const { downloadUrl } = response.data;
      
      // Create temporary link and trigger download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download file. Please try again.');
    } finally {
      setDownloadingFile(null);
    }
  };

  const handleDelete = async (fileId) => {
    if (onDelete) {
      await onDelete(fileId);
    }
  };

  const getFileTypeColor = (fileType) => {
    if (fileType.startsWith('image/')) return 'bg-green-100 text-green-800';
    if (fileType.startsWith('video/')) return 'bg-purple-100 text-purple-800';
    if (fileType.startsWith('audio/')) return 'bg-pink-100 text-pink-800';
    if (fileType.includes('pdf')) return 'bg-red-100 text-red-800';
    if (fileType.includes('document') || fileType.includes('text')) return 'bg-blue-100 text-blue-800';
    if (fileType.includes('spreadsheet') || fileType.includes('excel')) return 'bg-yellow-100 text-yellow-800';
    if (fileType.includes('zip')) return 'bg-gray-100 text-gray-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-4">
      {files.map((file) => (
        <div key={file.fileId} className="file-item">
          <div className="flex items-center justify-between">
            {/* File Info */}
            <div className="flex items-center space-x-4 flex-1">
              {/* File Icon */}
              <div className="text-3xl">
                {getFileIcon(file.filename)}
              </div>
              
              {/* File Details */}
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  {file.filename}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                  {/* File Type Badge */}
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getFileTypeColor(file.fileType)}`}>
                    {file.fileType.split('/')[1]?.toUpperCase() || 'FILE'}
                  </span>
                  
                  {/* File Size */}
                  <span>•</span>
                  <span>{formatFileSize(file.size)}</span>
                  
                  {/* Upload Date */}
                  <span>•</span>
                  <span>{formatDate(file.uploadedAt)}</span>
                  
                  {/* Uploader (if shown) */}
                  {showUploader && file.uploaderId && (
                    <>
                      <span>•</span>
                      <span>Uploaded by: {file.uploaderId.email}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex items-center space-x-2">
              {/* Download Button */}
              <button
                onClick={() => handleDownload(file.fileId, file.filename)}
                disabled={downloadingFile === file.fileId}
                className="btn btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {downloadingFile === file.fileId ? (
                  <>
                    <span className="loading-spinner h-4 w-4 mr-2"></span>
                    Downloading...
                  </>
                ) : (
                  <>
                    <span className="mr-1">⬇️</span>
                    Download
                  </>
                )}
              </button>
              
              {/* Delete Button (if shown) */}
              {showActions && (
                <button
                  onClick={() => handleDelete(file.fileId)}
                  className="btn btn-danger text-sm"
                >
                  <span className="mr-1">🗑️</span>
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
      
      {files.length === 0 && (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <div className="text-gray-400 text-5xl mb-4">📁</div>
          <p className="text-gray-600">No files found</p>
        </div>
      )}
    </div>
  );
};

export default FileList;
