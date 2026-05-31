import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Copy, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react';
import { AgentExecution } from '../types/Agent';

interface AgentResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  execution: AgentExecution | null;
  agentName: string;
}

const AgentResultsModal: React.FC<AgentResultsModalProps> = ({ 
  isOpen, 
  onClose, 
  execution, 
  agentName 
}) => {
  if (!isOpen || !execution) return null;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-success-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-error-500" />;
      case 'running':
        return <RefreshCw className="h-5 w-5 text-primary-500 animate-spin" />;
      default:
        return <Clock className="h-5 w-5 text-secondary-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-success-600 bg-success-50 border-success-200';
      case 'failed':
        return 'text-error-600 bg-error-50 border-error-200';
      case 'running':
        return 'text-primary-600 bg-primary-50 border-primary-200';
      default:
        return 'text-secondary-600 bg-secondary-50 border-secondary-200';
    }
  };

  const formatDuration = (duration?: number) => {
    if (!duration) return 'N/A';
    return `${(duration / 1000).toFixed(2)}s`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  const downloadResults = () => {
    if (!execution.output) return;
    
    const dataStr = JSON.stringify(execution.output, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${agentName}_results_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div className="absolute inset-0 bg-black/50" onClick={onClose} />
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-secondary-200">
            <div>
              <h2 className="text-xl font-semibold text-secondary-900">
                Agent Execution Results
              </h2>
              <p className="text-sm text-secondary-600">{agentName}</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={downloadResults}
                className="btn btn-outline btn-sm"
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </button>
              <button
                onClick={onClose}
                className="btn btn-ghost btn-sm"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
            {/* Execution Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="card p-4">
                <div className="flex items-center space-x-2 mb-2">
                  {getStatusIcon(execution.status)}
                  <span className={`text-sm font-medium px-2 py-1 rounded-full border ${getStatusColor(execution.status)}`}>
                    {execution.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-secondary-500">Status</p>
              </div>
              
              <div className="card p-4">
                <div className="text-lg font-semibold text-secondary-900">
                  {formatDuration(execution.duration)}
                </div>
                <p className="text-xs text-secondary-500">Duration</p>
              </div>
              
              <div className="card p-4">
                <div className="text-lg font-semibold text-secondary-900">
                  {execution.logs.length}
                </div>
                <p className="text-xs text-secondary-500">Log Entries</p>
              </div>
            </div>

            {/* Logs */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-secondary-900 mb-4">Execution Logs</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {execution.logs.map((log, index) => (
                  <div key={log.id} className="flex items-start space-x-3 p-3 bg-secondary-50 rounded-lg">
                    <div className="flex-shrink-0 mt-1">
                      {log.level === 'error' && <XCircle className="h-4 w-4 text-error-500" />}
                      {log.level === 'info' && <CheckCircle className="h-4 w-4 text-success-500" />}
                      {log.level === 'warn' && <Clock className="h-4 w-4 text-warning-500" />}
                      {log.level === 'debug' && <RefreshCw className="h-4 w-4 text-secondary-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-medium text-secondary-500 uppercase">
                          {log.level}
                        </span>
                        <span className="text-xs text-secondary-400">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-secondary-900 mt-1">{log.message}</p>
                      {log.data && (
                        <pre className="text-xs text-secondary-600 mt-2 bg-white p-2 rounded border overflow-x-auto">
                          {JSON.stringify(log.data, null, 2)}
                        </pre>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Results */}
            {execution.output && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-secondary-900">Extracted Results</h3>
                  <button
                    onClick={() => copyToClipboard(JSON.stringify(execution.output, null, 2))}
                    className="btn btn-outline btn-sm"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy JSON
                  </button>
                </div>
                <div className="bg-secondary-50 rounded-lg p-4">
                  <pre className="text-sm text-secondary-900 overflow-x-auto">
                    {JSON.stringify(execution.output, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            {/* Errors */}
            {execution.errors.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-secondary-900 mb-4">Errors</h3>
                <div className="space-y-3">
                  {execution.errors.map((error, index) => (
                    <div key={error.id} className="card p-4 border-error-200 bg-error-50">
                      <div className="flex items-start space-x-3">
                        <XCircle className="h-5 w-5 text-error-500 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="text-sm font-medium text-error-700 uppercase">
                              {error.type}
                            </span>
                            <span className="text-xs text-error-500">
                              {new Date(error.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm text-error-800 mb-2">{error.message}</p>
                          {error.details && (
                            <pre className="text-xs text-error-600 bg-white p-2 rounded border overflow-x-auto">
                              {JSON.stringify(error.details, null, 2)}
                            </pre>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AgentResultsModal;
