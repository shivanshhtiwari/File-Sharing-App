import React, { useState, useEffect } from 'react';
import { fileAPI } from '../services/api';
import FileUpload from '../components/FileUpload';
import FileList from '../components/FileList';
import FileStats from '../components/FileStats';

const UploaderDashboard = () => {
  const [files, setFiles] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch files and stats on component mount
  useEffect(() => {
    fetchFiles();
    fetchStats();
  }, []);

  const fetchFiles = async () => {
    try {
      const response = await fileAPI.getMyUploads();
      setFiles(response.data.files);
      setError('');
    } catch (error) {
      console.error('Error fetching files:', error);
      setError('Failed to load files');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fileAPI.getFileStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleFileUpload = async (fileData) => {
    setUploadProgress(0);
    setError('');
    setSuccess('');

    try {
      // Step 1: Get upload URL from backend
      const uploadResponse = await fileAPI.getUploadURL({
        filename: fileData.name,
        fileType: fileData.type,
        mimeType: fileData.type,
        size: fileData.size
      });

      const uploadMeta = uploadResponse?.data?.file;
      const uploadUrl = uploadMeta?.uploadURL;
      const fileId = uploadMeta?.fileId;

      if (!uploadUrl) {
        throw new Error('Upload URL not received from server');
      }

      // Step 2: Upload file directly to S3
      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const progress = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(progress);
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            resolve();
          } else {
            reject(new Error('Upload failed'));
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Upload failed'));
        });

        xhr.open('PUT', uploadUrl);
        xhr.setRequestHeader('Content-Type', fileData.type);
        xhr.send(fileData);
      });

      // Step 3: Refresh files list and stats
      await fetchFiles();
      await fetchStats();
      
      setSuccess(`File "${fileData.name}" uploaded successfully!`);
      setUploadProgress(null);
    } catch (error) {
      console.error('Upload error:', error);
      setError(`Failed to upload file: ${error.message}`);
      setUploadProgress(null);
    }
  };

  const handleFileDelete = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file?')) {
      return;
    }

    try {
      await fileAPI.deleteFile(fileId);
      await fetchFiles();
      await fetchStats();
      setSuccess('File deleted successfully!');
    } catch (error) {
      console.error('Delete error:', error);
      setError('Failed to delete file');
    }
  };

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Uploader Dashboard</h1>
        <p className="text-gray-600">Upload and manage your files</p>
      </div>

      {/* Stats Section */}
      {stats && <FileStats stats={stats} />}

      {/* Messages */}
      {error && (
        <div className="mb-6 alert alert-error">
          {error}
          <button 
            onClick={clearMessages}
            className="ml-4 text-red-600 hover:text-red-800"
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="mb-6 alert alert-success">
          {success}
          <button 
            onClick={clearMessages}
            className="ml-4 text-green-600 hover:text-green-800"
          >
            ×
          </button>
        </div>
      )}

      {/* Upload Progress */}
      {uploadProgress !== null && (
        <div className="mb-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-900">Uploading file...</span>
              <span className="text-sm text-blue-700">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Section */}
      <div className="mb-8">
        <FileUpload onFileUpload={handleFileUpload} disabled={uploadProgress !== null} />
      </div>

      {/* Files List */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Files</h2>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="loading-spinner mx-auto mb-4"></div>
            <p className="text-gray-600">Loading files...</p>
          </div>
        ) : files.length === 0 ? (
          <div className="text-center py-8 bg-white rounded-lg shadow-sm border-2 border-dashed border-gray-300">
            <div className="text-gray-400 text-5xl mb-4">📁</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No files uploaded yet</h3>
            <p className="text-gray-600 mb-4">Upload your first file to get started</p>
          </div>
        ) : (
          <FileList 
            files={files} 
            onDelete={handleFileDelete}
            showUploader={false}
            showActions={true}
          />
        )}
      </div>
    </div>
  );
};

export default UploaderDashboard;
