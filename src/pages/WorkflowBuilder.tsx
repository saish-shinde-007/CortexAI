import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Play, 
  Save, 
  Trash2, 
  Settings, 
  MousePointer,
  Type,
  Download,
  Clock,
  GitBranch,
  RotateCcw,
  Globe,
  Zap,
  Bot,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useAgent } from '../contexts/AgentContext';
import { WorkflowStep } from '../types/Agent';

interface WorkflowNodeProps {
  step: WorkflowStep;
  index: number;
  onEdit: (step: WorkflowStep) => void;
  onDelete: (stepId: string) => void;
}

const WorkflowNode: React.FC<WorkflowNodeProps> = ({ step, index, onEdit, onDelete }) => {
  const getStepIcon = (type: string) => {
    switch (type) {
      case 'navigate': return Globe;
      case 'click': return MousePointer;
      case 'input': return Type;
      case 'extract': return Download;
      case 'wait': return Clock;
      case 'condition': return GitBranch;
      case 'loop': return RotateCcw;
      case 'api_call': return Zap;
      default: return Bot;
    }
  };

  const getStepColor = (type: string) => {
    switch (type) {
      case 'navigate': return 'bg-blue-500';
      case 'click': return 'bg-green-500';
      case 'input': return 'bg-purple-500';
      case 'extract': return 'bg-orange-500';
      case 'wait': return 'bg-yellow-500';
      case 'condition': return 'bg-pink-500';
      case 'loop': return 'bg-indigo-500';
      case 'api_call': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'border-success-500 bg-success-50';
      case 'running': return 'border-primary-500 bg-primary-50';
      case 'failed': return 'border-error-500 bg-error-50';
      case 'skipped': return 'border-warning-500 bg-warning-50';
      default: return 'border-secondary-300 bg-white';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'running': return Bot;
      case 'failed': return XCircle;
      case 'skipped': return AlertCircle;
      default: return null;
    }
  };

  const Icon = getStepIcon(step.type);
  const StatusIcon = getStatusIcon(step.status || 'pending');

  return (
    <Draggable draggableId={step.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`relative group ${snapshot.isDragging ? 'z-50' : ''}`}
        >
          <motion.div
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className={`card p-4 cursor-move hover:shadow-medium transition-all duration-200 ${getStatusColor(step.status || 'pending')} ${
              snapshot.isDragging ? 'shadow-2xl rotate-2' : ''
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${getStepColor(step.type)}`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-secondary-900 text-sm">{step.name}</h3>
                  <p className="text-xs text-secondary-600">{step.type}</p>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                {StatusIcon && (
                  <StatusIcon className={`h-4 w-4 ${
                    step.status === 'completed' ? 'text-success-600' :
                    step.status === 'running' ? 'text-primary-600' :
                    step.status === 'failed' ? 'text-error-600' :
                    'text-warning-600'
                  }`} />
                )}
                <button
                  onClick={() => onEdit(step)}
                  className="p-1 rounded hover:bg-secondary-100 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Settings className="h-3 w-3 text-secondary-600" />
                </button>
                <button
                  onClick={() => onDelete(step.id)}
                  className="p-1 rounded hover:bg-error-100 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="h-3 w-3 text-error-600" />
                </button>
              </div>
            </div>
            
            <p className="text-xs text-secondary-600 mb-2">{step.description}</p>
            
            {step.duration && (
              <div className="text-xs text-secondary-500">
                Duration: {step.duration.toFixed(0)}ms
              </div>
            )}
            
            {step.error && (
              <div className="text-xs text-error-600 mt-2 p-2 bg-error-50 rounded">
                {step.error}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </Draggable>
  );
};

interface StepConfigModalProps {
  step: WorkflowStep | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (step: WorkflowStep) => void;
}

const StepConfigModal: React.FC<StepConfigModalProps> = ({ step, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState<WorkflowStep | null>(null);

  React.useEffect(() => {
    if (step) {
      setFormData({ ...step });
    }
  }, [step]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData) {
      onSave(formData);
      onClose();
    }
  };

  if (!isOpen || !formData) return null;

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
          className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 border-b border-secondary-200">
            <h2 className="text-xl font-semibold text-secondary-900">Configure Step</h2>
            <p className="text-sm text-secondary-600">Customize the workflow step parameters</p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Step Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input w-full"
                placeholder="Enter step name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="textarea w-full"
                placeholder="Enter step description"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">
                Configuration
              </label>
              <textarea
                value={JSON.stringify(formData.config, null, 2)}
                onChange={(e) => {
                  try {
                    const config = JSON.parse(e.target.value);
                    setFormData({ ...formData, config });
                  } catch (error) {
                    // Invalid JSON, keep the text as is
                  }
                }}
                className="textarea w-full font-mono text-sm"
                placeholder="Enter JSON configuration"
                rows={6}
              />
            </div>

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
                Save Changes
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const WorkflowBuilder: React.FC = () => {
  const { currentAgent, setCurrentAgent, createAgent, updateAgent, addWorkflowStep, updateWorkflowStep, deleteWorkflowStep, runAgent } = useAgent();
  const [selectedStep, setSelectedStep] = useState<WorkflowStep | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isCreatingAgent, setIsCreatingAgent] = useState(false);
  const [newAgentName, setNewAgentName] = useState('');

  const stepTypes = [
    { type: 'navigate', name: 'Navigate', icon: Globe, description: 'Navigate to a URL' },
    { type: 'click', name: 'Click', icon: MousePointer, description: 'Click on an element' },
    { type: 'input', name: 'Input', icon: Type, description: 'Enter text in a field' },
    { type: 'extract', name: 'Extract', icon: Download, description: 'Extract data from page' },
    { type: 'wait', name: 'Wait', icon: Clock, description: 'Wait for a condition' },
    { type: 'condition', name: 'Condition', icon: GitBranch, description: 'Conditional logic' },
    { type: 'loop', icon: RotateCcw, name: 'Loop', description: 'Repeat actions' },
    { type: 'api_call', name: 'API Call', icon: Zap, description: 'Make API request' },
  ];

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination || !currentAgent) return;

    const items = Array.from(currentAgent.workflow);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    updateAgent(currentAgent.id, { workflow: items });
  };

  const handleAddStep = (stepType: string) => {
    if (!currentAgent) return;

    const stepTemplate = stepTypes.find(s => s.type === stepType);
    if (!stepTemplate) return;

    const newStep: Omit<WorkflowStep, 'id'> = {
      type: stepType as any,
      name: stepTemplate.name,
      description: stepTemplate.description,
      configuration: {},
      config: {},
      position: { x: 0, y: 0 },
      status: 'pending',
    };

    addWorkflowStep(currentAgent.id, newStep);
  };

  const handleEditStep = (step: WorkflowStep) => {
    setSelectedStep(step);
    setIsConfigModalOpen(true);
  };

  const handleSaveStep = (updatedStep: WorkflowStep) => {
    if (!currentAgent) return;
    updateWorkflowStep(currentAgent.id, updatedStep.id, updatedStep);
  };

  const handleDeleteStep = (stepId: string) => {
    if (!currentAgent) return;
    deleteWorkflowStep(currentAgent.id, stepId);
  };

  const handleCreateAgent = () => {
    if (!newAgentName.trim()) return;
    
    const agent = createAgent(newAgentName, 'New workflow agent');
    setCurrentAgent(agent);
    setIsCreatingAgent(false);
    setNewAgentName('');
  };

  const handleRunWorkflow = () => {
    if (!currentAgent) return;
    runAgent(currentAgent.id);
  };

  return (
    <div className="space-y-6 min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Workflow Builder</h1>
          <p className="text-secondary-600">Create and manage your automation workflows</p>
        </div>
        <div className="flex items-center space-x-3">
          {currentAgent && (
            <>
              <button
                onClick={handleRunWorkflow}
                className="btn btn-primary"
              >
                <Play className="h-4 w-4 mr-2" />
                Run Workflow
              </button>
              <button className="btn btn-outline">
                <Save className="h-4 w-4 mr-2" />
                Save
              </button>
            </>
          )}
        </div>
      </div>

      {!currentAgent ? (
        /* Agent Selection */
        <div className="card p-16 text-center">
          <Bot className="h-20 w-20 text-secondary-400 mx-auto mb-6" />
          <h2 className="text-2xl font-semibold text-secondary-900 mb-3">No Agent Selected</h2>
          <p className="text-secondary-600 mb-8 max-w-md mx-auto">Create a new agent or select an existing one to start building workflows</p>
          
          {isCreatingAgent ? (
            <div className="max-w-md mx-auto space-y-6">
              <input
                type="text"
                value={newAgentName}
                onChange={(e) => setNewAgentName(e.target.value)}
                placeholder="Enter agent name"
                className="input w-full text-center"
                autoFocus
              />
              <div className="flex space-x-4">
                <button
                  onClick={handleCreateAgent}
                  className="btn btn-primary btn-lg flex-1 px-6 py-3"
                >
                  Create Agent
                </button>
                <button
                  onClick={() => setIsCreatingAgent(false)}
                  className="btn btn-outline btn-lg px-6 py-3"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsCreatingAgent(true)}
              className="btn btn-primary btn-lg px-8 py-3"
            >
              <Plus className="h-5 w-5 mr-2" />
              Create New Agent
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Step Library */}
          <div className="lg:col-span-1">
            <div className="card p-4 sticky top-6">
              <h3 className="font-semibold text-secondary-900 mb-4">Step Library</h3>
              <div className="space-y-2">
                {stepTypes.map((stepType) => {
                  const Icon = stepType.icon;
                  return (
                    <button
                      key={stepType.type}
                      onClick={() => handleAddStep(stepType.type)}
                      className="w-full flex items-center space-x-3 p-3 rounded-lg hover:bg-secondary-50 transition-colors text-left"
                    >
                      <div className="p-1 rounded bg-secondary-100">
                        <Icon className="h-4 w-4 text-secondary-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-secondary-900">{stepType.name}</div>
                        <div className="text-xs text-secondary-600">{stepType.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Workflow Canvas */}
          <div className="lg:col-span-3">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-secondary-900">{currentAgent.name}</h3>
                  <p className="text-sm text-secondary-600">{currentAgent.description}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`badge ${
                    currentAgent.status === 'active' ? 'badge-success' :
                    currentAgent.status === 'paused' ? 'badge-warning' :
                    currentAgent.status === 'error' ? 'badge-error' :
                    'badge-secondary'
                  }`}>
                    {currentAgent.status}
                  </span>
                </div>
              </div>

              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="workflow">
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-[400px] p-4 rounded-lg border-2 border-dashed transition-colors ${
                        snapshot.isDraggingOver ? 'border-primary-300 bg-primary-50' : 'border-secondary-300'
                      }`}
                    >
                      {currentAgent.workflow.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-80 text-center py-12">
                          <Bot className="h-16 w-16 text-secondary-400 mb-6" />
                          <h4 className="text-xl font-semibold text-secondary-900 mb-3">No steps yet</h4>
                          <p className="text-secondary-600 mb-6 max-w-sm">Drag steps from the library to build your workflow</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {currentAgent.workflow.map((step, index) => (
                            <WorkflowNode
                              key={step.id}
                              step={step}
                              index={index}
                              onEdit={handleEditStep}
                              onDelete={handleDeleteStep}
                            />
                          ))}
                        </div>
                      )}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            </div>
          </div>
        </div>
      )}

      {/* Step Configuration Modal */}
      <StepConfigModal
        step={selectedStep}
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        onSave={handleSaveStep}
      />
    </div>
  );
};

export default WorkflowBuilder;
