import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Play, 
  Download, 
  Eye, 
  Trash2, 
  Settings, 
  Globe, 
  Database, 
  FileText, 
  BarChart3, 
  Filter,
  Search,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Zap,
  Shield,
  Activity
} from 'lucide-react';

interface ExtractionJob {
  id: string;
  name: string;
  url: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'paused';
  progress: number;
  recordsExtracted: number;
  createdAt: string;
  completedAt?: string;
  duration?: number;
  error?: string;
  selectors: Record<string, string>;
  outputFormat: 'json' | 'csv' | 'xml' | 'excel';
  stealth: boolean;
  proxy: string;
}

interface ExtractionTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: React.ComponentType<any>;
  selectors: Record<string, string>;
  outputFormat: 'json' | 'csv' | 'xml' | 'excel';
}

const DataExtraction: React.FC = () => {
  const [jobs, setJobs] = useState<ExtractionJob[]>([
    {
      id: '1',
      name: 'E-commerce Product Data',
      url: 'https://example-store.com/products',
      status: 'completed',
      progress: 100,
      recordsExtracted: 1247,
      createdAt: '2024-01-15T10:30:00Z',
      completedAt: '2024-01-15T10:45:00Z',
      duration: 900000,
      selectors: {
        title: '.product-title',
        price: '.price',
        description: '.description',
        image: '.product-image img'
      },
      outputFormat: 'json',
      stealth: true,
      proxy: 'US-East-1'
    },
    {
      id: '2',
      name: 'News Articles Scraping',
      url: 'https://news-site.com/articles',
      status: 'running',
      progress: 65,
      recordsExtracted: 423,
      createdAt: '2024-01-15T11:00:00Z',
      selectors: {
        title: 'h1.article-title',
        price: '',
        description: '.article-content',
        image: '.article-image'
      },
      outputFormat: 'csv',
      stealth: false,
      proxy: ''
    },
    {
      id: '3',
      name: 'Real Estate Listings',
      url: 'https://realestate.com/listings',
      status: 'failed',
      progress: 0,
      recordsExtracted: 0,
      createdAt: '2024-01-15T09:15:00Z',
      error: 'Connection timeout after 30 seconds',
      selectors: {
        title: '.listing-title',
        price: '.listing-price',
        description: '.listing-description',
        image: '.listing-image'
      },
      outputFormat: 'excel',
      stealth: true,
      proxy: 'EU-West-1'
    }
  ]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<ExtractionJob | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const templates: ExtractionTemplate[] = [
    {
      id: '1',
      name: 'E-commerce Products',
      description: 'Extract product information from online stores',
      category: 'E-commerce',
      icon: Globe,
      selectors: {
        title: '.product-title, h1, .product-name',
        price: '.price, .cost, .amount',
        description: '.description, .product-desc',
        image: '.product-image img, .thumbnail img'
      },
      outputFormat: 'json'
    },
    {
      id: '2',
      name: 'News Articles',
      description: 'Scrape news articles and blog posts',
      category: 'Content',
      icon: FileText,
      selectors: {
        title: 'h1, .article-title, .headline',
        price: '',
        description: '.content, .article-body, .post-content',
        image: '.article-image, .featured-image'
      },
      outputFormat: 'csv'
    },
    {
      id: '3',
      name: 'Real Estate',
      description: 'Extract property listings and details',
      category: 'Real Estate',
      icon: Database,
      selectors: {
        title: '.listing-title, .property-name',
        price: '.price, .listing-price, .cost',
        description: '.description, .property-desc',
        image: '.listing-image, .property-photo'
      },
      outputFormat: 'excel'
    },
    {
      id: '4',
      name: 'Job Listings',
      description: 'Scrape job postings from career sites',
      category: 'Jobs',
      icon: BarChart3,
      selectors: {
        title: '.job-title, h2, .position',
        price: '.salary, .wage, .compensation',
        description: '.job-description, .requirements',
        image: '.company-logo, .job-image'
      },
      outputFormat: 'json'
    }
  ];

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.url.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || job.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success-100 text-success-800 border-success-200';
      case 'running': return 'bg-primary-100 text-primary-800 border-primary-200';
      case 'failed': return 'bg-error-100 text-error-800 border-error-200';
      case 'paused': return 'bg-warning-100 text-warning-800 border-warning-200';
      default: return 'bg-secondary-100 text-secondary-800 border-secondary-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'running': return Activity;
      case 'failed': return XCircle;
      case 'paused': return Clock;
      default: return AlertCircle;
    }
  };

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  const handleCreateJob = (template: ExtractionTemplate) => {
    const newJob: ExtractionJob = {
      id: Date.now().toString(),
      name: `New ${template.name} Extraction`,
      url: '',
      status: 'pending',
      progress: 0,
      recordsExtracted: 0,
      createdAt: new Date().toISOString(),
      selectors: template.selectors,
      outputFormat: template.outputFormat,
      stealth: false,
      proxy: ''
    };
    setJobs(prev => [newJob, ...prev]);
    setSelectedJob(newJob);
    setIsCreateModalOpen(false);
  };

  const handleRunJob = (jobId: string) => {
    setJobs(prev => prev.map(job => 
      job.id === jobId 
        ? { ...job, status: 'running', progress: 0 }
        : job
    ));
    
    // Simulate job execution
    setTimeout(() => {
      setJobs(prev => prev.map(job => 
        job.id === jobId 
          ? { 
              ...job, 
              status: 'completed', 
              progress: 100, 
              recordsExtracted: Math.floor(Math.random() * 1000) + 100,
              completedAt: new Date().toISOString(),
              duration: Math.floor(Math.random() * 300000) + 60000
            }
          : job
      ));
    }, 5000);
  };

  const handleStopJob = (jobId: string) => {
    setJobs(prev => prev.map(job => 
      job.id === jobId 
        ? { ...job, status: 'paused' }
        : job
    ));
  };

  const handleDeleteJob = (jobId: string) => {
    setJobs(prev => prev.filter(job => job.id !== jobId));
    if (selectedJob?.id === jobId) {
      setSelectedJob(null);
    }
  };

  const statusCounts = {
    all: jobs.length,
    pending: jobs.filter(j => j.status === 'pending').length,
    running: jobs.filter(j => j.status === 'running').length,
    completed: jobs.filter(j => j.status === 'completed').length,
    failed: jobs.filter(j => j.status === 'failed').length,
  };

  return (
    <div className="space-y-6 min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Data Extraction</h1>
          <p className="text-secondary-600">Extract structured data from any website</p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="btn btn-primary px-6 py-2"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Extraction
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
        {Object.entries(statusCounts).map(([status, count]) => (
          <motion.div
            key={status}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6 text-center"
          >
            <div className="text-2xl font-bold text-secondary-900">{count}</div>
            <div className="text-sm text-secondary-600 capitalize">{status}</div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
              <input
                type="text"
                placeholder="Search extractions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pl-10 w-full"
              />
            </div>
          </div>
          <div className="flex space-x-2">
            {Object.entries(statusCounts).map(([status, count]) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`btn btn-sm ${
                  filterStatus === status ? 'btn-primary' : 'btn-outline'
                }`}
              >
                {status} ({count})
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Jobs List */}
        <div className="lg:col-span-2">
          <div className="card p-8">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">Extraction Jobs</h2>
            <div className="space-y-4">
              {filteredJobs.map((job) => {
                const StatusIcon = getStatusIcon(job.status);
                return (
                  <motion.div
                    key={job.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-medium ${
                      selectedJob?.id === job.id ? 'border-primary-300 bg-primary-50' : 'border-secondary-200'
                    }`}
                    onClick={() => setSelectedJob(job)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-secondary-900 mb-1">{job.name}</h3>
                        <p className="text-sm text-secondary-600 truncate">{job.url}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-secondary-500">
                          <span>{job.recordsExtracted} records</span>
                          <span>{job.outputFormat.toUpperCase()}</span>
                          {job.stealth && <span className="flex items-center"><Shield className="h-3 w-3 mr-1" />Stealth</span>}
                          {job.proxy && <span>Proxy: {job.proxy}</span>}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`badge border ${getStatusColor(job.status)}`}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {job.status}
                        </span>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteJob(job.id); }}
                          className="p-1 rounded hover:bg-error-100 text-error-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {job.status === 'running' && (
                      <div className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-secondary-600">Progress</span>
                          <span className="font-medium text-secondary-900">{job.progress}%</span>
                        </div>
                        <div className="w-full bg-secondary-200 rounded-full h-2">
                          <div 
                            className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${job.progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="text-xs text-secondary-500">
                        Created: {new Date(job.createdAt).toLocaleDateString()}
                        {job.duration && ` • Duration: ${formatDuration(job.duration)}`}
                      </div>
                      <div className="flex space-x-2">
                        {job.status === 'running' ? (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleStopJob(job.id); }}
                            className="btn btn-outline btn-sm"
                          >
                            <Clock className="h-4 w-4 mr-1" />
                            Stop
                          </button>
                        ) : job.status === 'pending' || job.status === 'paused' ? (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleRunJob(job.id); }}
                            className="btn btn-primary btn-sm"
                          >
                            <Play className="h-4 w-4 mr-1" />
                            Run
                          </button>
                        ) : job.status === 'completed' ? (
                          <button
                            onClick={(e) => { e.stopPropagation(); }}
                            className="btn btn-success btn-sm"
                          >
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {job.error && (
                      <div className="mt-3 p-3 bg-error-50 border border-error-200 rounded-lg">
                        <div className="flex items-center text-error-800 text-sm">
                          <XCircle className="h-4 w-4 mr-2" />
                          {job.error}
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Job Details */}
        <div className="lg:col-span-1">
          {selectedJob ? (
            <div className="card p-8">
              <h3 className="text-lg font-semibold text-secondary-900 mb-4">Job Details</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Name</label>
                  <p className="text-sm text-secondary-900">{selectedJob.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">URL</label>
                  <p className="text-sm text-secondary-900 break-all">{selectedJob.url}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Selectors</label>
                  <div className="space-y-2">
                    {Object.entries(selectedJob.selectors).map(([key, value]) => (
                      value && (
                        <div key={key} className="text-xs">
                          <span className="font-medium text-secondary-600">{key}:</span>
                          <span className="ml-2 text-secondary-900 font-mono">{value}</span>
                        </div>
                      )
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Output Format</label>
                  <span className="badge badge-primary">{selectedJob.outputFormat.toUpperCase()}</span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Settings</label>
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center">
                      <Shield className={`h-3 w-3 mr-2 ${selectedJob.stealth ? 'text-success-600' : 'text-secondary-400'}`} />
                      Stealth Mode: {selectedJob.stealth ? 'Enabled' : 'Disabled'}
                    </div>
                    {selectedJob.proxy && (
                      <div className="flex items-center">
                        <Globe className="h-3 w-3 mr-2 text-primary-600" />
                        Proxy: {selectedJob.proxy}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card p-12 text-center">
              <Database className="h-16 w-16 text-secondary-400 mx-auto mb-6" />
              <h3 className="text-lg font-semibold text-secondary-900 mb-2">No Job Selected</h3>
              <p className="text-secondary-600">Select a job to view details and configuration</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Job Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setIsCreateModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-secondary-200">
                <h2 className="text-xl font-semibold text-secondary-900">Create New Extraction</h2>
                <p className="text-sm text-secondary-600">Choose a template or create a custom extraction</p>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {templates.map((template) => {
                    const Icon = template.icon;
                    return (
                      <button
                        key={template.id}
                        onClick={() => handleCreateJob(template)}
                        className="p-4 rounded-lg border border-secondary-200 hover:border-primary-300 hover:bg-primary-50 transition-all text-left group"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="p-2 rounded-lg bg-primary-100 group-hover:bg-primary-200 transition-colors">
                            <Icon className="h-5 w-5 text-primary-600" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-secondary-900 mb-1">{template.name}</h3>
                            <p className="text-sm text-secondary-600 mb-2">{template.description}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-secondary-500">{template.category}</span>
                              <span className="badge badge-primary text-xs">{template.outputFormat.toUpperCase()}</span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DataExtraction;
