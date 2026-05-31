import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Play, 
  Pause, 
  Settings, 
  Trash2, 
  Edit3, 
  Copy, 
  MoreVertical,
  Bot,
  Activity,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Shield,
  Globe,
  Database,
  Zap,
  Eye,
  EyeOff,
  BarChart3,
  Tag,
  Calendar,
  User,
  X,
  Loader2,
  ExternalLink
} from 'lucide-react';
import { useAgent } from '../contexts/AgentContext';
import { Agent } from '../types/Agent';
import HumanLikeAgentDemo from '../components/HumanLikeAgentDemo';

interface AgentCardProps {
  agent: Agent;
  onEdit: (agent: Agent) => void;
  onDelete: (agent: Agent) => void;
  onRun: (agent: Agent) => void;
  onStop: (agent: Agent) => void;
  onDuplicate: (agent: Agent) => void;
}

const AgentCard: React.FC<AgentCardProps> = ({ 
  agent, 
  onEdit, 
  onDelete, 
  onRun, 
  onStop, 
  onDuplicate 
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-success-100 text-success-800 border-success-200';
      case 'paused': return 'bg-warning-100 text-warning-800 border-warning-200';
      case 'error': return 'bg-error-100 text-error-800 border-error-200';
      default: return 'bg-secondary-100 text-secondary-800 border-secondary-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return CheckCircle;
      case 'paused': return Pause;
      case 'error': return XCircle;
      default: return Clock;
    }
  };

  const StatusIcon = getStatusIcon(agent.status);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="card p-6 hover:shadow-medium transition-all duration-200 group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start space-x-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-secondary-900 mb-1">{agent.name}</h3>
            <p className="text-sm text-secondary-600 mb-2">{agent.description}</p>
            <div className="flex items-center space-x-4 text-xs text-secondary-500">
              <span className="flex items-center">
                <Calendar className="h-3 w-3 mr-1" />
                {new Date(agent.createdAt).toLocaleDateString()}
              </span>
              <span className="flex items-center">
                <Activity className="h-3 w-3 mr-1" />
                {agent.metrics?.totalRuns || 0} runs
              </span>
              <span className="flex items-center">
                <Clock className="h-3 w-3 mr-1" />
                {(agent.avgDuration || agent.metrics?.averageExecutionTime || 0).toFixed(0)}ms avg
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className={`badge border ${getStatusColor(agent.status)}`}>
            <StatusIcon className="h-3 w-3 mr-1" />
            {agent.status}
          </span>
          
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-lg hover:bg-secondary-100 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreVertical className="h-4 w-4 text-secondary-600" />
            </button>
            
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-secondary-200 py-1 z-10"
                >
                  <button
                    onClick={() => { onEdit(agent); setShowMenu(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-secondary-700 hover:bg-secondary-100 flex items-center space-x-2"
                  >
                    <Edit3 className="h-4 w-4" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => { onDuplicate(agent); setShowMenu(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-secondary-700 hover:bg-secondary-100 flex items-center space-x-2"
                  >
                    <Copy className="h-4 w-4" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    onClick={() => { onDelete(agent); setShowMenu(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-error-600 hover:bg-error-100 flex items-center space-x-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-secondary-600">Success Rate</span>
          <span className="font-medium text-secondary-900">{(agent.successRate || agent.metrics?.successRate || 0).toFixed(1)}%</span>
        </div>
        <div className="w-full bg-secondary-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-success-500 to-success-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${agent.successRate || agent.metrics?.successRate || 0}%` }}
          />
        </div>
      </div>

      {/* Tags */}
      {agent.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {agent.tags.map((tag: string, index: number) => (
            <span key={index} className="badge badge-secondary text-xs">
              <Tag className="h-3 w-3 mr-1" />
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Features */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4 text-xs text-secondary-600">
          <div className="flex items-center">
            <Shield className={`h-4 w-4 mr-1 ${agent.stealth?.enabled ? 'text-success-600' : 'text-secondary-400'}`} />
            <span>Stealth</span>
          </div>
          <div className="flex items-center">
            <BarChart3 className={`h-4 w-4 mr-1 ${agent.monitoring?.enabled ? 'text-success-600' : 'text-secondary-400'}`} />
            <span>Monitoring</span>
          </div>
          <div className="flex items-center">
            <Database className={`h-4 w-4 mr-1 ${agent.workflow.length > 0 ? 'text-success-600' : 'text-secondary-400'}`} />
            <span>{agent.workflow.length} steps</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex space-x-2">
        {agent.status === 'active' ? (
          <button
            onClick={() => onStop(agent)}
            className="btn btn-outline btn-sm flex-1"
          >
            <Pause className="h-4 w-4 mr-1" />
            Stop
          </button>
        ) : (
          <button
            onClick={() => onRun(agent)}
            className="btn btn-primary btn-sm flex-1"
          >
            <Play className="h-4 w-4 mr-1" />
            Run
          </button>
        )}
        <button
          onClick={() => onEdit(agent)}
          className="btn btn-ghost btn-sm"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
};

interface CreateAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, description: string, type: string, customConfig?: any) => void;
}

const CreateAgentModal: React.FC<CreateAgentModalProps> = ({ isOpen, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('web-scraper');
  const [targetUrl, setTargetUrl] = useState('');
  const [selectors, setSelectors] = useState({
    title: 'h1',
    content: 'p',
    links: 'a'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      const customConfig = type === 'web-scraper' ? { targetUrl, selectors } : {};
      onCreate(name, description, type, customConfig);
      setName('');
      setDescription('');
      setType('web-scraper');
      setTargetUrl('');
      setSelectors({ title: 'h1', content: 'p', links: 'a' });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white rounded-xl shadow-2xl max-w-md w-full"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 border-b border-secondary-200">
            <h2 className="text-xl font-semibold text-secondary-900">Create New Agent</h2>
            <p className="text-sm text-secondary-600">Set up a new AI agent for automation</p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Agent Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input w-full"
                placeholder="Enter agent name"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="textarea w-full"
                placeholder="Describe what this agent will do"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Agent Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="input w-full"
              >
                <option value="web-scraper">Web Scraper</option>
                <option value="api-integration">API Integration</option>
                <option value="data-processor">Data Processor</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            {type === 'web-scraper' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Target Website URL
                  </label>
                  <input
                    type="url"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    className="input w-full"
                    placeholder="https://httpbin.org/html (CORS-friendly demo)"
                    required
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    <p className="font-medium mb-2">💡 Quick Test URLs:</p>
                    <div className="flex flex-wrap gap-1 mb-2">
                      <button
                        type="button"
                        onClick={() => setTargetUrl('https://httpbin.org/html')}
                        className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200"
                      >
                        httpbin.org
                      </button>
                      <button
                        type="button"
                        onClick={() => setTargetUrl('https://quotes.toscrape.com/')}
                        className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs hover:bg-green-200"
                      >
                        quotes.toscrape.com
                      </button>
                      <button
                        type="button"
                        onClick={() => setTargetUrl('https://books.toscrape.com/')}
                        className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs hover:bg-purple-200"
                      >
                        books.toscrape.com
                      </button>
                    </div>
                    <p className="text-red-500">
                      ⚠️ Most real estate sites (Redfin, Zillow) block CORS requests
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Data Selectors (CSS Selectors)
                  </label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <label className="text-sm text-secondary-600 w-16">Title:</label>
                      <input
                        type="text"
                        value={selectors.title}
                        onChange={(e) => setSelectors(prev => ({ ...prev, title: e.target.value }))}
                        className="input flex-1"
                        placeholder="h1, .title, #main-title"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <label className="text-sm text-secondary-600 w-16">Content:</label>
                      <input
                        type="text"
                        value={selectors.content}
                        onChange={(e) => setSelectors(prev => ({ ...prev, content: e.target.value }))}
                        className="input flex-1"
                        placeholder="p, .content, .description"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <label className="text-sm text-secondary-600 w-16">Links:</label>
                      <input
                        type="text"
                        value={selectors.links}
                        onChange={(e) => setSelectors(prev => ({ ...prev, links: e.target.value }))}
                        className="input flex-1"
                        placeholder="a, .link, .nav-link"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {type === 'api-integration' && (
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">
                  API Endpoint
                </label>
                <input
                  type="url"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  className="input w-full"
                  placeholder="https://api.example.com/data"
                />
              </div>
            )}

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-outline px-6 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary px-6 py-2"
              >
                Create Agent
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

interface ExecutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent: Agent | null;
  executionLogs: string[];
  isRunning: boolean;
  extractedData: any;
}

const ExecutionModal: React.FC<ExecutionModalProps> = ({ 
  isOpen, 
  onClose, 
  agent, 
  executionLogs, 
  isRunning, 
  extractedData 
}) => {
  if (!isOpen || !agent) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden"
        >
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <Bot className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {agent.name} - Execution
                </h2>
                <p className="text-sm text-gray-500">
                  {agent.type === 'web-scraper' ? 'Web Scraping' : 
                   agent.type === 'api-integration' ? 'API Integration' : 
                   'Data Processing'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 space-y-6 max-h-[calc(90vh-120px)] overflow-y-auto">
            {/* Target URL */}
            {agent.configuration.targetUrl && (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Globe className="h-4 w-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Target URL:</span>
                </div>
                <div className="flex items-center space-x-2">
                  <code className="text-sm text-gray-800 bg-white px-2 py-1 rounded border flex-1">
                    {agent.configuration.targetUrl}
                  </code>
                  <a
                    href={agent.configuration.targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                  >
                    <ExternalLink className="h-4 w-4 text-gray-600" />
                  </a>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  💡 CORS-friendly URLs work best: httpbin.org, jsonplaceholder.typicode.com, api.github.com
                </div>
              </div>
            )}

            {/* Execution Status */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {isRunning ? (
                  <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                ) : (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                )}
                <span className="text-sm font-medium text-gray-700">
                  {isRunning ? 'Running...' : 'Completed'}
                </span>
              </div>
            </div>

            {/* Execution Logs */}
            <div className="bg-gray-900 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-3">
                <Activity className="h-4 w-4 text-green-400" />
                <span className="text-sm font-medium text-green-400">Execution Logs</span>
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {executionLogs.map((log, index) => (
                  <div key={index} className="text-sm text-gray-300 font-mono">
                    <span className="text-gray-500">[{new Date().toLocaleTimeString()}]</span> {log}
                  </div>
                ))}
                {executionLogs.length === 0 && (
                  <div className="text-sm text-gray-500 italic">
                    No logs yet...
                  </div>
                )}
              </div>
            </div>

            {/* Extracted Data */}
            {extractedData && (
              <div className={`rounded-lg p-4 ${extractedData.method === 'demo-data' ? 'bg-yellow-50' : 'bg-green-50'}`}>
                <div className="flex items-center space-x-2 mb-3">
                  <Eye className={`h-4 w-4 ${extractedData.method === 'demo-data' ? 'text-yellow-600' : 'text-green-600'}`} />
                  <span className={`text-sm font-medium ${extractedData.method === 'demo-data' ? 'text-yellow-700' : 'text-green-700'}`}>
                    {extractedData.method === 'demo-data' ? 'Demo Data (CORS Blocked)' : 'Extracted Data'}
                  </span>
                </div>
                {extractedData.note && (
                  <div className="mb-3 p-2 bg-yellow-100 border border-yellow-300 rounded text-sm text-yellow-800">
                    {extractedData.note}
                  </div>
                )}
                <pre className="text-sm text-gray-800 bg-white p-3 rounded border overflow-x-auto">
                  {JSON.stringify(extractedData, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const AgentStudio: React.FC = () => {
  const { agents, createAgent, updateAgent, deleteAgent, runAgent, stopAgent } = useAgent();
  
  console.log('AgentStudio: Current agents:', agents);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isExecutionModalOpen, setIsExecutionModalOpen] = useState(false);
  const [executingAgent, setExecutingAgent] = useState<Agent | null>(null);
  const [executionLogs, setExecutionLogs] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [showHumanLikeDemo, setShowHumanLikeDemo] = useState(false);

  const filteredAgents = agents.filter(agent => {
    const matchesSearch = agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         agent.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || agent.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleCreateAgent = (name: string, description: string, type: string, customConfig?: any) => {
    console.log('AgentStudio: Creating agent with:', { name, description, type, customConfig });
    const agent = createAgent(name, description, type, customConfig);
    console.log('AgentStudio: Agent created:', agent);
  };

  const handleEditAgent = (agent: Agent) => {
    // Navigate to workflow builder with this agent
    window.location.href = `/workflow?agent=${agent.id}`;
  };

  const handleDeleteAgent = (agent: Agent) => {
    if (window.confirm(`Are you sure you want to delete "${agent.name}"?`)) {
      deleteAgent(agent.id);
    }
  };

  const handleDuplicateAgent = (agent: Agent) => {
    const duplicatedAgent = createAgent(`${agent.name} (Copy)`, agent.description);
    // Copy workflow and settings
    updateAgent(duplicatedAgent.id, {
      workflow: agent.workflow,
      stealth: agent.stealth,
      monitoring: agent.monitoring,
    });
  };

  const handleRunAgent = async (agent: Agent) => {
    try {
      setExecutingAgent(agent);
      setIsExecutionModalOpen(true);
      setExecutionLogs([]);
      setExtractedData(null);
      setIsRunning(true);

      // Add initial log
      setExecutionLogs(prev => [...prev, `Starting ${agent.type} agent: ${agent.name}`]);
      
      if (agent.configuration.targetUrl) {
        setExecutionLogs(prev => [...prev, `Target URL: ${agent.configuration.targetUrl}`]);
        setExecutionLogs(prev => [...prev, `Making HTTP request to: ${agent.configuration.targetUrl}`]);
      }

      if (agent.type === 'web-scraper' && agent.configuration.selectors) {
        setExecutionLogs(prev => [...prev, `Configured selectors: ${JSON.stringify(agent.configuration.selectors)}`]);
      }

      if (agent.type === 'api-integration' && agent.configuration.apiEndpoint) {
        setExecutionLogs(prev => [...prev, `API Endpoint: ${agent.configuration.apiEndpoint}`]);
        setExecutionLogs(prev => [...prev, `HTTP Method: ${agent.configuration.apiMethod || 'GET'}`]);
      }

      // Simulate real-time execution with logs
      const logInterval = setInterval(() => {
        if (agent.type === 'web-scraper') {
          setExecutionLogs(prev => [...prev, `Parsing HTML content... (${new Date().toLocaleTimeString()})`]);
        } else if (agent.type === 'api-integration') {
          setExecutionLogs(prev => [...prev, `Processing API response... (${new Date().toLocaleTimeString()})`]);
        } else {
          setExecutionLogs(prev => [...prev, `Processing data... (${new Date().toLocaleTimeString()})`]);
        }
      }, 1000);

      // Run the actual agent and get real results
      const result = await runAgent(agent.id);

      // Clear interval and add completion log
      clearInterval(logInterval);
      setExecutionLogs(prev => [...prev, 'Agent execution completed successfully!']);

      // Use the real extracted data from the agent execution
      if (result) {
        setExtractedData(result);
        setExecutionLogs(prev => [...prev, `Data extracted: ${JSON.stringify(result).substring(0, 100)}...`]);
      } else {
        setExecutionLogs(prev => [...prev, 'No data extracted from the target source']);
      }

      setIsRunning(false);
    } catch (error) {
      console.error('Error running agent:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setExecutionLogs(prev => [...prev, `Error: ${errorMessage}`]);
      
      // If it's a CORS error, show demo data
      if (errorMessage.includes('CORS Error') || errorMessage.includes('cors')) {
        setExecutionLogs(prev => [...prev, 'Showing demo data instead...']);
        
        // Show demo data based on agent type
        if (agent.type === 'web-scraper') {
          setExtractedData({
            url: agent.configuration.targetUrl,
            extractedData: {
              title: "Sample Property Title",
              content: "This is demo data because the target website blocks CORS requests. In a real scenario, you would need to use official APIs or backend scraping services.",
              links: ["https://example.com/property1", "https://example.com/property2"],
              price: "$750,000",
              bedrooms: "3",
              bathrooms: "2",
              sqft: "1,500"
            },
            timestamp: new Date().toISOString(),
            method: 'demo-data',
            note: 'This is demo data due to CORS restrictions'
          });
        }
      }
      
      setIsRunning(false);
    }
  };

  const handleStopAgent = (agent: Agent) => {
    stopAgent(agent.id);
  };

  const handleHumanLikeDemo = async (operation: any) => {
    try {
      // Simulate human-like agent execution
      console.log('Executing human-like operation:', operation);
      
      // In a real implementation, this would use the HumanLikeAgentEngine
      // For now, we'll simulate the execution
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Human-like operation completed');
    } catch (error) {
      console.error('Error in human-like demo:', error);
      throw error;
    }
  };

  const statusCounts = {
    all: agents.length,
    active: agents.filter(a => a.status === 'active').length,
    paused: agents.filter(a => a.status === 'paused').length,
    error: agents.filter(a => a.status === 'error').length,
    draft: agents.filter(a => a.status === 'draft').length,
  };

  return (
    <div className="space-y-6 min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Agent Studio</h1>
          <p className="text-secondary-600">Manage and monitor your AI agents</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowHumanLikeDemo(!showHumanLikeDemo)}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
              showHumanLikeDemo 
                ? 'bg-purple-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Bot className="h-4 w-4" />
            <span>Human-like Demo</span>
          </button>
          <button
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="btn btn-outline btn-sm"
          >
            {viewMode === 'grid' ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn btn-primary px-6 py-2"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Agent
          </button>
        </div>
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
            <input
              type="text"
              placeholder="Search agents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input w-full"
            />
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

      {/* Human-like Demo */}
      {showHumanLikeDemo && (
        <div className="mb-8">
          <HumanLikeAgentDemo onExecute={handleHumanLikeDemo} />
        </div>
      )}

      {/* Agents Grid */}
      {filteredAgents.length === 0 ? (
        <div className="card p-16 text-center">
          <Bot className="h-20 w-20 text-secondary-400 mx-auto mb-6" />
          <h3 className="text-xl font-semibold text-secondary-900 mb-3">
            {searchQuery || filterStatus !== 'all' ? 'No agents found' : 'No agents yet'}
          </h3>
          <p className="text-secondary-600 mb-8 max-w-md mx-auto">
            {searchQuery || filterStatus !== 'all' 
              ? 'Try adjusting your search or filter criteria'
              : 'Create your first AI agent to get started with automation'
            }
          </p>
          {!searchQuery && filterStatus === 'all' && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="btn btn-primary btn-lg px-8 py-3"
            >
              <Plus className="h-5 w-5 mr-2" />
              Create Your First Agent
            </button>
          )}
        </div>
      ) : (
        <div className={`grid gap-6 ${
          viewMode === 'grid' 
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
            : 'grid-cols-1'
        }`}>
          <AnimatePresence>
            {filteredAgents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                onEdit={handleEditAgent}
                onDelete={handleDeleteAgent}
                onRun={handleRunAgent}
                onStop={handleStopAgent}
                onDuplicate={handleDuplicateAgent}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create Agent Modal */}
      <CreateAgentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateAgent}
      />

      <ExecutionModal
        isOpen={isExecutionModalOpen}
        onClose={() => setIsExecutionModalOpen(false)}
        agent={executingAgent}
        executionLogs={executionLogs}
        isRunning={isRunning}
        extractedData={extractedData}
      />
    </div>
  );
};

export default AgentStudio;
