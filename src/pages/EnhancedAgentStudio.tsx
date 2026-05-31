import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bot, 
  Plus, 
  Play, 
  Pause, 
  Settings, 
  Eye, 
  EyeOff, 
  Trash2, 
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Zap,
  Database,
  Globe,
  Workflow,
  Monitor,
  Bell,
  Download,
  Upload,
  RefreshCw,
  Filter,
  Search
} from 'lucide-react';
import { useAgents } from '../contexts/EnhancedAgentContext';
import { Agent, WorkflowStep } from '../types/Agent';
import { AgentExecution, AgentTemplate } from '../types/Agent';
import AgentResultsModal from '../components/AgentResultsModal';

const AgentStudio: React.FC = () => {
  const {
    agents,
    executions,
    templates,
    createAgent,
    updateAgent,
    deleteAgent,
    runAgent,
    pauseAgent,
    stopAgent,
    activateAgent,
    createAgentFromTemplate,
    loading,
    error
  } = useAgents();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState<'all' | 'active' | 'paused' | 'error' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [runningAgents, setRunningAgents] = useState<Set<string>>(new Set());
  const [selectedExecution, setSelectedExecution] = useState<AgentExecution | null>(null);
  const [showResultsModal, setShowResultsModal] = useState(false);

  // Filter agents based on status and search
  const filteredAgents = agents.filter(agent => {
    const matchesFilter = filter === 'all' || agent.status === filter;
    const matchesSearch = agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         agent.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Get status counts
  const statusCounts = agents.reduce((acc, agent) => {
    acc[agent.status] = (acc[agent.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleCreateAgent = async (name: string, description: string, type: string) => {
    const agentData: Partial<Agent> = {
      name,
      description,
      type: type as any,
      tags: []
    };
    
    const agent = await createAgent(agentData);
    if (agent) {
      setIsCreateModalOpen(false);
    }
  };

  const handleCreateFromTemplate = async (templateId: string) => {
    const agent = await createAgentFromTemplate(templateId);
    if (agent) {
      setIsTemplateModalOpen(false);
    }
  };

  const handleRunAgent = async (agent: Agent) => {
    setRunningAgents(prev => new Set(prev).add(agent.id));
    try {
      const execution = await runAgent(agent.id);
      if (execution) {
        // Show results modal after execution
        setTimeout(() => {
          setSelectedExecution(execution);
          setShowResultsModal(true);
        }, 1000);
      }
    } finally {
      setRunningAgents(prev => {
        const newSet = new Set(prev);
        newSet.delete(agent.id);
        return newSet;
      });
    }
  };

  const handleStopAgent = async (agent: Agent) => {
    await stopAgent(agent.id);
  };

  const handlePauseAgent = async (agent: Agent) => {
    await pauseAgent(agent.id);
  };

  const handleActivateAgent = async (agent: Agent) => {
    await activateAgent(agent.id);
  };

  const handleDeleteAgent = async (agent: Agent) => {
    if (window.confirm(`Are you sure you want to delete "${agent.name}"?`)) {
      await deleteAgent(agent.id);
    }
  };

  const handleViewResults = (execution: AgentExecution) => {
    setSelectedExecution(execution);
    setShowResultsModal(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-success-500" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-warning-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-error-500" />;
      case 'running':
        return <RefreshCw className="h-4 w-4 text-primary-500 animate-spin" />;
      default:
        return <Clock className="h-4 w-4 text-secondary-400" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'web-scraper':
        return <Globe className="h-5 w-5" />;
      case 'data-processor':
        return <Database className="h-5 w-5" />;
      case 'api-integration':
        return <Zap className="h-5 w-5" />;
      case 'workflow-automation':
        return <Workflow className="h-5 w-5" />;
      case 'monitoring':
        return <Monitor className="h-5 w-5" />;
      case 'notification':
        return <Bell className="h-5 w-5" />;
      default:
        return <Bot className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-success-600 bg-success-50 border-success-200';
      case 'paused':
        return 'text-warning-600 bg-warning-50 border-warning-200';
      case 'error':
        return 'text-error-600 bg-error-50 border-error-200';
      case 'running':
        return 'text-primary-600 bg-primary-50 border-primary-200';
      default:
        return 'text-secondary-600 bg-secondary-50 border-secondary-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-primary-500 animate-spin mx-auto mb-4" />
          <p className="text-secondary-600">Loading agents...</p>
        </div>
      </div>
    );
  }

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
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="btn btn-outline btn-sm"
          >
            {viewMode === 'grid' ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setIsTemplateModalOpen(true)}
            className="btn btn-outline px-6 py-2"
          >
            <Download className="h-4 w-4 mr-2" />
            Templates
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

      {/* Filters and Search */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
              <input
                type="text"
                placeholder="Search agents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input w-full pl-10"
              />
            </div>
          </div>
          <div className="flex space-x-2">
            {(['all', 'active', 'paused', 'error', 'draft'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`btn btn-sm ${
                  filter === status ? 'btn-primary' : 'btn-outline'
                }`}
              >
                {status} ({statusCounts[status] || 0})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Agents List/Grid */}
      {filteredAgents.length === 0 ? (
        <div className="card p-16 text-center">
          <Bot className="h-20 w-20 text-secondary-400 mx-auto mb-6" />
          <h3 className="text-xl font-semibold text-secondary-900 mb-3">No agents yet</h3>
          <p className="text-secondary-600 mb-8 max-w-md mx-auto">Create your first AI agent to get started with automation</p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn btn-primary btn-lg px-8 py-3"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Your First Agent
          </button>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
          {filteredAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              executions={executions.get(agent.id) || []}
              running={runningAgents.has(agent.id)}
              onRun={handleRunAgent}
              onStop={handleStopAgent}
              onPause={handlePauseAgent}
              onActivate={handleActivateAgent}
              onDelete={handleDeleteAgent}
              onViewResults={handleViewResults}
              viewMode={viewMode}
            />
          ))}
        </div>
      )}

      {/* Create Agent Modal */}
      <CreateAgentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateAgent}
      />

      {/* Template Modal */}
      <TemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        templates={templates}
        onCreate={handleCreateFromTemplate}
      />

      {/* Results Modal */}
      <AgentResultsModal
        isOpen={showResultsModal}
        onClose={() => setShowResultsModal(false)}
        execution={selectedExecution}
        agentName={selectedExecution ? agents.find(a => a.id === selectedExecution.agentId)?.name || 'Unknown' : ''}
      />
    </div>
  );
};

// Agent Card Component
interface AgentCardProps {
  agent: Agent;
  executions: AgentExecution[];
  running: boolean;
  onRun: (agent: Agent) => void;
  onStop: (agent: Agent) => void;
  onPause: (agent: Agent) => void;
  onActivate: (agent: Agent) => void;
  onDelete: (agent: Agent) => void;
  onViewResults: (execution: AgentExecution) => void;
  viewMode: 'grid' | 'list';
}

const AgentCard: React.FC<AgentCardProps> = ({
  agent,
  executions,
  running,
  onRun,
  onStop,
  onPause,
  onActivate,
  onDelete,
  onViewResults,
  viewMode
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const lastExecution = executions[executions.length - 1];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-success-500" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-warning-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-error-500" />;
      case 'running':
        return <RefreshCw className="h-4 w-4 text-primary-500 animate-spin" />;
      default:
        return <Clock className="h-4 w-4 text-secondary-400" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'web-scraper':
        return <Globe className="h-5 w-5" />;
      case 'data-processor':
        return <Database className="h-5 w-5" />;
      case 'api-integration':
        return <Zap className="h-5 w-5" />;
      case 'workflow-automation':
        return <Workflow className="h-5 w-5" />;
      case 'monitoring':
        return <Monitor className="h-5 w-5" />;
      case 'notification':
        return <Bell className="h-5 w-5" />;
      default:
        return <Bot className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-success-600 bg-success-50 border-success-200';
      case 'paused':
        return 'text-warning-600 bg-warning-50 border-warning-200';
      case 'error':
        return 'text-error-600 bg-error-50 border-error-200';
      case 'running':
        return 'text-primary-600 bg-primary-50 border-primary-200';
      default:
        return 'text-secondary-600 bg-secondary-50 border-secondary-200';
    }
  };

  if (viewMode === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              {getTypeIcon(agent.type || 'custom')}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-secondary-900 truncate">
                {agent.name}
              </h3>
              <p className="text-sm text-secondary-600 truncate">
                {agent.description}
              </p>
              <div className="flex items-center space-x-4 mt-2">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(agent.status)}`}>
                  {getStatusIcon(agent.status)}
                  <span className="ml-1 capitalize">{agent.status}</span>
                </span>
                <span className="text-xs text-secondary-500">
                  {agent.metrics?.totalRuns || 0} runs
                </span>
                <span className="text-xs text-secondary-500">
                  {agent.metrics?.successRate?.toFixed(1) || '0.0'}% success
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {agent.status === 'active' ? (
              <button
                onClick={() => onPause(agent)}
                className="btn btn-outline btn-sm"
              >
                <Pause className="h-4 w-4 mr-1" />
                Pause
              </button>
            ) : agent.status === 'paused' ? (
              <button
                onClick={() => onActivate(agent)}
                className="btn btn-primary btn-sm"
              >
                <Play className="h-4 w-4 mr-1" />
                Activate
              </button>
            ) : (
              <button
                onClick={() => onRun(agent)}
                disabled={running}
                className="btn btn-primary btn-sm"
              >
                {running ? (
                  <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Play className="h-4 w-4 mr-1" />
                )}
                Run
              </button>
            )}
            <button
              onClick={() => onDelete(agent)}
              className="btn btn-ghost btn-sm text-error-600 hover:bg-error-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-6 hover:shadow-lg transition-shadow"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            {getTypeIcon(agent.type || 'custom')}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-secondary-900">
              {agent.name}
            </h3>
            <p className="text-sm text-secondary-600">
              {agent.description}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="btn btn-ghost btn-sm"
          >
            <Settings className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(agent)}
            className="btn btn-ghost btn-sm text-error-600 hover:bg-error-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(agent.status)}`}>
            {getStatusIcon(agent.status)}
            <span className="ml-1 capitalize">{agent.status}</span>
          </span>
          <span className="text-xs text-secondary-500">
            {(agent.type || 'custom').replace('-', ' ')}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-secondary-500">Runs:</span>
            <span className="ml-1 font-medium">{agent.metrics?.totalRuns || 0}</span>
          </div>
          <div>
            <span className="text-secondary-500">Success:</span>
            <span className="ml-1 font-medium">{agent.metrics?.successRate?.toFixed(1) || '0.0'}%</span>
          </div>
        </div>

        {lastExecution && (
          <div className="text-xs text-secondary-500">
            Last run: {new Date(lastExecution.startTime).toLocaleString()}
          </div>
        )}

        <div className="flex space-x-2">
          {agent.status === 'active' ? (
            <button
              onClick={() => onPause(agent)}
              className="btn btn-outline btn-sm flex-1"
            >
              <Pause className="h-4 w-4 mr-1" />
              Pause
            </button>
          ) : agent.status === 'paused' ? (
            <button
              onClick={() => onActivate(agent)}
              className="btn btn-primary btn-sm flex-1"
            >
              <Play className="h-4 w-4 mr-1" />
              Activate
            </button>
          ) : (
            <button
              onClick={() => onRun(agent)}
              disabled={running}
              className="btn btn-primary btn-sm flex-1"
            >
              {running ? (
                <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <Play className="h-4 w-4 mr-1" />
              )}
              Run
            </button>
          )}
          {lastExecution && (
            <button
              onClick={() => onViewResults(lastExecution)}
              className="btn btn-outline btn-sm"
              title="View Results"
            >
              <BarChart3 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Create Agent Modal
interface CreateAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, description: string, type: string) => void;
}

const CreateAgentModal: React.FC<CreateAgentModalProps> = ({ isOpen, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('web-scraper');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onCreate(name, description, type);
      setName('');
      setDescription('');
      setType('web-scraper');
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
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div className="absolute inset-0 bg-black/50" onClick={onClose} />
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative bg-white rounded-lg shadow-xl w-full max-w-md"
        >
          <form onSubmit={handleSubmit} className="p-6">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">Create New Agent</h2>
            
            <div className="space-y-4">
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
                  <option value="data-processor">Data Processor</option>
                  <option value="api-integration">API Integration</option>
                  <option value="workflow-automation">Workflow Automation</option>
                  <option value="monitoring">Monitoring</option>
                  <option value="notification">Notification</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-4 mt-6">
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

// Template Modal
interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  templates: AgentTemplate[];
  onCreate: (templateId: string) => void;
}

const TemplateModal: React.FC<TemplateModalProps> = ({ isOpen, onClose, templates, onCreate }) => {
  if (!isOpen) return null;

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
          className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[80vh] overflow-hidden"
        >
          <div className="p-6 border-b border-secondary-200">
            <h2 className="text-xl font-semibold text-secondary-900">Agent Templates</h2>
            <p className="text-sm text-secondary-600">Choose a template to quickly create a new agent</p>
          </div>

          <div className="p-6 overflow-y-auto max-h-96">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map((template) => (
                <div
                  key={template.id}
                  className="card p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => {
                    onCreate(template.id);
                    onClose();
                  }}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      {template.type === 'web-scraper' && <Globe className="h-6 w-6 text-primary-500" />}
                      {template.type === 'data-processor' && <Database className="h-6 w-6 text-primary-500" />}
                      {template.type === 'api-integration' && <Zap className="h-6 w-6 text-primary-500" />}
                      {template.type === 'workflow-automation' && <Workflow className="h-6 w-6 text-primary-500" />}
                      {template.type === 'monitoring' && <Monitor className="h-6 w-6 text-primary-500" />}
                      {template.type === 'notification' && <Bell className="h-6 w-6 text-primary-500" />}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-secondary-900">{template.name}</h3>
                      <p className="text-sm text-secondary-600 mt-1">{template.description}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="text-xs text-secondary-500">{template.category}</span>
                        <span className="text-xs text-secondary-500">•</span>
                        <span className="text-xs text-secondary-500">{template.difficulty}</span>
                        <span className="text-xs text-secondary-500">•</span>
                        <span className="text-xs text-secondary-500">{template.estimatedTime} min</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end p-6 border-t border-secondary-200">
            <button
              onClick={onClose}
              className="btn btn-outline px-6 py-2"
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AgentStudio;
