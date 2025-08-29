'use client';

import { useState, useEffect } from 'react';

interface RAGMetrics {
  documentCount: number;
  cacheSize: number;
  uptime: number;
  llm: boolean;
}

interface PerformanceMetrics {
  responseTime: string;
  cacheHit: boolean;
  chunksRetrieved: number;
  conversationLength: number;
}

interface RAGDashboardProps {
  isVisible: boolean;
  onClose: () => void;
  lastPerformance?: PerformanceMetrics;
}

export default function RAGDashboard({ isVisible, onClose, lastPerformance }: RAGDashboardProps) {
  const [metrics, setMetrics] = useState<RAGMetrics | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isVisible) {
      fetchMetrics();
    }
  }, [isVisible]);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/chat');
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Failed to fetch RAG metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-xl bg-black/50 z-50 flex items-center justify-center">
      <div className="backdrop-blur-2xl bg-white/5 rounded-3xl p-8 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto border border-white/10 shadow-2xl shadow-white/5">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">RAG System Dashboard</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* System Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="backdrop-blur-xl bg-white/5 rounded-2xl p-5 border border-white/10 shadow-lg shadow-white/5">
            <h3 className="text-lg font-semibold text-white mb-3">System Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-white/70">Status:</span>
                <span className="text-green-400 font-medium">Ready</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/70">LLM:</span>
                <span className={`font-medium ${metrics?.llm ? 'text-green-400' : 'text-red-400'}`}>
                  {metrics?.llm ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/70">Uptime:</span>
                <span className="text-blue-400 font-medium">
                  {metrics?.uptime ? `${Math.floor(metrics.uptime / 60)}m ${Math.floor(metrics.uptime % 60)}s` : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          <div className="backdrop-blur-xl bg-white/5 rounded-2xl p-5 border border-white/10 shadow-lg shadow-white/5">
            <h3 className="text-lg font-semibold text-white mb-3">Document Processing</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-white/70">Documents:</span>
                <span className="text-blue-400 font-medium">{metrics?.documentCount || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/70">Cache Size:</span>
                <span className="text-purple-400 font-medium">{metrics?.cacheSize || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/70">Chunks:</span>
                <span className="text-yellow-400 font-medium">{(metrics?.documentCount || 0) * 10}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        {lastPerformance && (
          <div className="backdrop-blur-xl bg-white/5 rounded-2xl p-5 mb-6 border border-white/10 shadow-lg shadow-white/5">
            <h3 className="text-lg font-semibold text-white mb-3">Last Response Performance</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">{lastPerformance.responseTime}</div>
                <div className="text-sm text-white/60">Response Time</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">{lastPerformance.chunksRetrieved}</div>
                <div className="text-sm text-white/60">Chunks Retrieved</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400">{lastPerformance.conversationLength}</div>
                <div className="text-sm text-white/60">Conversation Length</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${lastPerformance.cacheHit ? 'text-green-400' : 'text-orange-400'}`}>
                  {lastPerformance.cacheHit ? 'HIT' : 'MISS'}
                </div>
                <div className="text-sm text-white/60">Cache Status</div>
              </div>
            </div>
          </div>
        )}

        {/* System Features */}
        <div className="backdrop-blur-xl bg-white/5 rounded-2xl p-5 border border-white/10 shadow-lg shadow-white/5">
          <h3 className="text-lg font-semibold text-white mb-3">Advanced Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-400 rounded-full shadow-lg shadow-green-400/50"></div>
              <span className="text-white/80">Semantic Document Chunking</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-400 rounded-full shadow-lg shadow-green-400/50"></div>
              <span className="text-white/80">Conversation Memory</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-400 rounded-full shadow-lg shadow-green-400/50"></div>
              <span className="text-white/80">Intelligent Caching</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-400 rounded-full shadow-lg shadow-green-400/50"></div>
              <span className="text-white/80">Topic Analysis</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-400 rounded-full shadow-lg shadow-green-400/50"></div>
              <span className="text-white/80">Performance Monitoring</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-400 rounded-full shadow-lg shadow-green-400/50"></div>
              <span className="text-white/80">Enhanced Retrieval</span>
            </div>
          </div>
        </div>

        {/* Refresh Button */}
        <div className="mt-6 text-center">
          <button
            onClick={fetchMetrics}
            disabled={loading}
            className="relative px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 rounded-2xl text-white font-medium transition-all duration-300 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-105 disabled:hover:scale-100 overflow-hidden"
          >

            {loading ? 'Refreshing...' : 'Refresh Metrics'}
          </button>
        </div>
      </div>
    </div>
  );
}
