import React, { useState } from 'react';

const SearchBar = ({ onSearch }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query.trim());
  };

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <form onSubmit={handleSubmit} className="flex items-center space-x-4">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-400 text-xl">🔍</span>
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search files by name..."
            className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <span className="text-gray-400 hover:text-gray-600 text-xl">×</span>
            </button>
          )}
        </div>
        
        <button
          type="submit"
          className="btn btn-primary"
        >
          Search
        </button>
      </form>
      
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="text-sm text-gray-600">Quick filters:</span>
        <button
          type="button"
          onClick={() => {
            setQuery('pdf');
            onSearch('pdf');
          }}
          className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
        >
          PDF
        </button>
        <button
          type="button"
          onClick={() => {
            setQuery('image');
            onSearch('image');
          }}
          className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
        >
          Images
        </button>
        <button
          type="button"
          onClick={() => {
            setQuery('doc');
            onSearch('doc');
          }}
          className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
        >
          Documents
        </button>
        <button
          type="button"
          onClick={() => {
            setQuery('video');
            onSearch('video');
          }}
          className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
        >
          Videos
        </button>
      </div>
    </div>
  );
};

export default SearchBar;
