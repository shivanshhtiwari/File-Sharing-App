import React, { useState, useEffect } from 'react';
import { fileAPI } from '../services/api';
import FileList from '../components/FileList';
import FileStats from '../components/FileStats';
import SearchBar from '../components/SearchBar';

const DownloaderDashboard = () => {
  const [files, setFiles] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('uploadedAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Fetch files and stats on component mount and when filters change
  useEffect(() => {
    fetchFiles();
  }, [searchQuery, currentPage, sortBy, sortOrder]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchFiles = async () => {
    setIsLoading(true);
    setError('');

    try {
      const params = {
        page: currentPage,
        limit: 10,
        sort: sortBy,
        order: sortOrder
      };

      // Add search query if exists
      if (searchQuery) {
        const response = await fileAPI.searchFiles(searchQuery, params);
        setFiles(response.data.files);
        setTotalPages(response.data.totalPages || 1);
      } else {
        const response = await fileAPI.listFiles(params);
        setFiles(response.data.files);
        setTotalPages(response.data.totalPages || 1);
      }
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

  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      // Toggle sort order if same field
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // Change sort field and default to desc
      setSortBy(field);
      setSortOrder('desc');
    }
    setCurrentPage(1); // Reset to first page when sorting
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const clearError = () => {
    setError('');
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Downloader Dashboard</h1>
        <p className="text-gray-600">Browse and download shared files</p>
      </div>

      {/* Stats Section */}
      {stats && <FileStats stats={stats} />}

      {/* Error Message */}
      {error && (
        <div className="mb-6 alert alert-error">
          {error}
          <button 
            onClick={clearError}
            className="ml-4 text-red-600 hover:text-red-800"
          >
            ×
          </button>
        </div>
      )}

      {/* Search and Filters */}
      <div className="mb-6">
        <SearchBar onSearch={handleSearch} />
      </div>

      {/* Sort Controls */}
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700">Sort by:</span>
          <button
            onClick={() => handleSort('uploadedAt')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              sortBy === 'uploadedAt'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Upload Date {sortBy === 'uploadedAt' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          <button
            onClick={() => handleSort('filename')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              sortBy === 'filename'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Name {sortBy === 'filename' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          <button
            onClick={() => handleSort('size')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              sortBy === 'size'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Size {sortBy === 'size' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
        </div>

        {/* Results count */}
        <div className="text-sm text-gray-600">
          {searchQuery && `Search results for "${searchQuery}"`}
        </div>
      </div>

      {/* Files List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            {searchQuery ? 'Search Results' : 'All Files'}
          </h2>
          <span className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="loading-spinner mx-auto mb-4"></div>
            <p className="text-gray-600">Loading files...</p>
          </div>
        ) : files.length === 0 ? (
          <div className="text-center py-8 bg-white rounded-lg shadow-sm border-2 border-dashed border-gray-300">
            <div className="text-gray-400 text-5xl mb-4">📁</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery ? 'No files found' : 'No files available'}
            </h3>
            <p className="text-gray-600 mb-4">
              {searchQuery 
                ? `No files match your search for "${searchQuery}"`
                : 'No files have been uploaded yet'
              }
            </p>
            {searchQuery && (
              <button
                onClick={() => handleSearch('')}
                className="btn btn-secondary"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <>
            <FileList 
              files={files} 
              showUploader={true}
              showActions={false}
            />
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex justify-center">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-1 rounded-md text-sm font-medium bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  {/* Page numbers */}
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-3 py-1 rounded-md text-sm font-medium ${
                            currentPage === pageNum
                              ? 'bg-blue-600 text-white'
                              : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 rounded-md text-sm font-medium bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DownloaderDashboard;
