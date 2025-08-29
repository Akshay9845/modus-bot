'use client';

import { useState, useEffect } from 'react';

interface DataStatus {
  staticData: boolean;
  liveData: boolean;
  lastUpdated: Date | null;
  dataSource: string;
}

interface DashboardProps {
  onClose: () => void;
}

export default function DataStatusDashboard({ onClose }: DashboardProps) {
  const [dataStatus, setDataStatus] = useState<DataStatus | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState('');

  useEffect(() => {
    fetchDataStatus();
  }, []);

  const fetchDataStatus = async () => {
    try {
      const response = await fetch('/api/chat?action=status');
      const data = await response.json();
      setDataStatus(data.dataStatus);
    } catch (error) {
      console.error('Failed to fetch data status:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setRefreshMessage('');
    
    try {
      const response = await fetch('/api/chat?action=refresh');
      const data = await response.json();
      
      if (response.ok) {
        setRefreshMessage('✅ Live data refreshed successfully!');
        // Refresh the status after a moment
        setTimeout(() => {
          fetchDataStatus();
        }, 1000);
      } else {
        setRefreshMessage('❌ Failed to refresh live data');
      }
    } catch (error) {
      setRefreshMessage('❌ Error refreshing live data');
    } finally {
      setIsRefreshing(false);
      // Clear message after 3 seconds
      setTimeout(() => setRefreshMessage(''), 3000);
    }
  };

  if (!dataStatus) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-white">Loading data status...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-white">Data Status Dashboard</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Data Source Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-700 rounded-xl p-4">
            <h3 className="text-lg font-medium text-white mb-2">Static Data</h3>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${dataStatus.staticData ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-gray-300">
                {dataStatus.staticData ? 'Available' : 'Not Available'}
              </span>
            </div>
            <p className="text-sm text-gray-400 mt-2">
              Comprehensive JSON data with detailed company information
            </p>
          </div>

          <div className="bg-gray-700 rounded-xl p-4">
            <h3 className="text-lg font-medium text-white mb-2">Live Data</h3>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${dataStatus.liveData ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-gray-300">
                {dataStatus.liveData ? 'Available' : 'Not Available'}
              </span>
            </div>
            <p className="text-sm text-gray-400 mt-2">
              Real-time data scraped from moduseti.com
            </p>
          </div>
        </div>

        {/* Data Source Info */}
        <div className="bg-gray-700 rounded-xl p-4 mb-6">
          <h3 className="text-lg font-medium text-white mb-2">Data Source</h3>
          <p className="text-gray-300 mb-2">{dataStatus.dataSource}</p>
          {dataStatus.lastUpdated && (
            <p className="text-sm text-gray-400">
              Last Updated: {new Date(dataStatus.lastUpdated).toLocaleString()}
            </p>
          )}
        </div>

        {/* Refresh Controls */}
        <div className="bg-gray-700 rounded-xl p-4 mb-6">
          <h3 className="text-lg font-medium text-white mb-4">Live Data Management</h3>
          
          <div className="flex items-center space-x-4 mb-4">
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                isRefreshing
                  ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isRefreshing ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Refreshing...</span>
                </div>
              ) : (
                '🔄 Refresh Live Data'
              )}
            </button>
            
            <button
              onClick={fetchDataStatus}
              className="px-4 py-2 rounded-lg font-medium bg-gray-600 hover:bg-gray-700 text-white transition-all"
            >
              📊 Update Status
            </button>
          </div>

          {refreshMessage && (
            <div className={`p-3 rounded-lg ${
              refreshMessage.includes('✅') ? 'bg-green-600/20 text-green-400' : 'bg-red-600/20 text-red-400'
            }`}>
              {refreshMessage}
            </div>
          )}
        </div>

        {/* Information */}
        <div className="bg-blue-600/20 border border-blue-500/30 rounded-xl p-4">
          <h3 className="text-lg font-medium text-blue-300 mb-2">ℹ️ How It Works</h3>
          <div className="text-blue-200 text-sm space-y-2">
            <p>• <strong>Static Data:</strong> Comprehensive company information stored locally</p>
            <p>• <strong>Live Data:</strong> Real-time scraping from moduseti.com website</p>
            <p>• <strong>Hybrid Mode:</strong> Combines both sources for best results</p>
            <p>• <strong>Auto-cache:</strong> Live data cached for 1 hour to avoid excessive requests</p>
          </div>
        </div>
      </div>
    </div>
  );
}
