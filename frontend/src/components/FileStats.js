import React from 'react';

const FileStats = ({ stats }) => {
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const statCards = [
    {
      title: 'Total Files',
      value: stats?.totalFiles || 0,
      icon: '📁',
      color: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      title: 'Total Storage Used',
      value: formatFileSize(stats?.totalStorageUsed || 0),
      icon: '💾',
      color: 'bg-green-50 text-green-700 border-green-200'
    },
    {
      title: 'My Uploads',
      value: stats?.myUploads || 0,
      icon: '⬆️',
      color: 'bg-purple-50 text-purple-700 border-purple-200'
    },
    {
      title: 'Available Storage',
      value: formatFileSize((100 * 1024 * 1024 * 1024) - (stats?.totalStorageUsed || 0)), // 100GB total
      icon: '📊',
      color: 'bg-yellow-50 text-yellow-700 border-yellow-200'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statCards.map((card, index) => (
        <div
          key={index}
          className={`card border-2 ${card.color} hover:shadow-lg transition-shadow duration-200`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-75">{card.title}</p>
              <p className="text-2xl font-bold mt-1">{card.value}</p>
            </div>
            <div className="text-3xl opacity-75">
              {card.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default FileStats;
