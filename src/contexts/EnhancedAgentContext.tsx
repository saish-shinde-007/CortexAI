import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Agent, AgentExecution, AgentTemplate, WorkflowStep } from '../types/Agent';
import { AgentService } from '../services/AgentService';
import { ProductionAgentEngine } from '../services/ProductionAgentEngine';
import { ProductionDatabaseService } from '../services/ProductionDatabaseService';

interface AgentContextType {
  agents: Agent[];
  executions: Map<string, AgentExecution[]>;
  templates: AgentTemplate[];
  createAgent: (agentData: Partial<Agent>) => Promise<Agent | null>;
  updateAgent: (id: string, updates: Partial<Agent>) => Promise<Agent | null>;
  deleteAgent: (id: string) => Promise<boolean>;
  runAgent: (id: string, input?: any) => Promise<AgentExecution | null>;
  pauseAgent: (id: string) => Promise<boolean>;
  stopAgent: (id: string) => Promise<boolean>;
  activateAgent: (id: string) => Promise<boolean>;
  getAgent: (id: string) => Promise<Agent | null>;
  getAgentExecutions: (id: string) => Promise<AgentExecution[]>;
  getExecution: (executionId: string) => Promise<AgentExecution | null>;
  createAgentFromTemplate: (templateId: string, customizations?: Partial<Agent>) => Promise<Agent | null>;
  getTemplates: () => Promise<AgentTemplate[]>;
  loading: boolean;
  error: string | null;
}

const AgentContext = createContext<AgentContextType | undefined>(undefined);

export const useAgents = () => {
  const context = useContext(AgentContext);
  if (context === undefined) {
    throw new Error('useAgents must be used within an AgentProvider');
  }
  return context;
};

interface AgentProviderProps {
  children: ReactNode;
}

export const AgentProvider: React.FC<AgentProviderProps> = ({ children }) => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [executions, setExecutions] = useState<Map<string, AgentExecution[]>>(new Map());
  const [templates, setTemplates] = useState<AgentTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const agentService = AgentService.getInstance();
  const productionEngine = ProductionAgentEngine.getInstance();
  const databaseService = ProductionDatabaseService.getInstance();

  useEffect(() => {
    loadAgents();
    loadTemplates();
  }, []);

  const loadAgents = async () => {
    try {
      setLoading(true);
      const allAgents = await agentService.getAllAgents();
      setAgents(allAgents);
      
      // Load executions for each agent
      const executionsMap = new Map<string, AgentExecution[]>();
      for (const agent of allAgents) {
        const agentExecutions = await agentService.getAgentExecutions(agent.id);
        executionsMap.set(agent.id, agentExecutions);
      }
      setExecutions(executionsMap);
      
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load agents');
    } finally {
      setLoading(false);
    }
  };

  const loadTemplates = async () => {
    try {
      const allTemplates = await agentService.getAgentTemplates();
      setTemplates(allTemplates);
    } catch (err) {
      console.error('Failed to load templates:', err);
    }
  };

  const createAgent = async (agentData: Partial<Agent>): Promise<Agent | null> => {
    try {
      const agent = await agentService.createAgent(agentData);
      if (agent) {
        setAgents(prev => [...prev, agent]);
        setExecutions(prev => new Map(prev.set(agent.id, [])));
      }
      return agent;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create agent');
      return null;
    }
  };

  const updateAgent = async (id: string, updates: Partial<Agent>): Promise<Agent | null> => {
    try {
      const agent = await agentService.updateAgent(id, updates);
      if (agent) {
        setAgents(prev => prev.map(a => a.id === id ? agent : a));
      }
      return agent;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update agent');
      return null;
    }
  };

  const deleteAgent = async (id: string): Promise<boolean> => {
    try {
      const success = await agentService.deleteAgent(id);
      if (success) {
        setAgents(prev => prev.filter(a => a.id !== id));
        setExecutions(prev => {
          const newMap = new Map(prev);
          newMap.delete(id);
          return newMap;
        });
      }
      return success;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete agent');
      return false;
    }
  };

  const runAgent = async (id: string, input?: any): Promise<AgentExecution | null> => {
    try {
      setError(null);
      
      // Get the agent first
      const agent = await agentService.getAgent(id);
      if (!agent) {
        throw new Error('Agent not found');
      }
      
      // Use production engine for real execution
      const execution = await productionEngine.executeAgent(agent);
      
      if (execution) {
        setExecutions(prev => {
          const newMap = new Map(prev);
          const agentExecutions = newMap.get(id) || [];
          newMap.set(id, [...agentExecutions, execution]);
          return newMap;
        });
        
        // Update agent metrics
        const updatedAgent = await agentService.getAgent(id);
        if (updatedAgent) {
          setAgents(prev => prev.map(a => a.id === id ? updatedAgent : a));
        }
      }
      return execution;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run agent');
      return null;
    }
  };

  const pauseAgent = async (id: string): Promise<boolean> => {
    try {
      const success = await agentService.pauseAgent(id);
      if (success) {
        setAgents(prev => prev.map(a => 
          a.id === id ? { ...a, status: 'paused', isActive: false } : a
        ));
      }
      return success;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to pause agent');
      return false;
    }
  };

  const stopAgent = async (id: string): Promise<boolean> => {
    try {
      const success = await agentService.stopAgent(id);
      if (success) {
        setAgents(prev => prev.map(a => 
          a.id === id ? { ...a, status: 'draft', isActive: false } : a
        ));
      }
      return success;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to stop agent');
      return false;
    }
  };

  const activateAgent = async (id: string): Promise<boolean> => {
    try {
      const success = await agentService.activateAgent(id);
      if (success) {
        setAgents(prev => prev.map(a => 
          a.id === id ? { ...a, status: 'active', isActive: true } : a
        ));
      }
      return success;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to activate agent');
      return false;
    }
  };

  const getAgent = async (id: string): Promise<Agent | null> => {
    try {
      return await agentService.getAgent(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get agent');
      return null;
    }
  };

  const getAgentExecutions = async (id: string): Promise<AgentExecution[]> => {
    try {
      return await productionEngine.getAgentExecutions(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get agent executions');
      return [];
    }
  };

  const getExecution = async (executionId: string): Promise<AgentExecution | null> => {
    try {
      return await productionEngine.getExecution(executionId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get execution');
      return null;
    }
  };

  const createAgentFromTemplate = async (templateId: string, customizations?: Partial<Agent>): Promise<Agent | null> => {
    try {
      const agent = await agentService.createAgentFromTemplate(templateId, customizations);
      if (agent) {
        setAgents(prev => [...prev, agent]);
        setExecutions(prev => new Map(prev.set(agent.id, [])));
      }
      return agent;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create agent from template');
      return null;
    }
  };

  const getTemplates = async (): Promise<AgentTemplate[]> => {
    try {
      return await agentService.getAgentTemplates();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get templates');
      return [];
    }
  };

  const value: AgentContextType = {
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
    getAgent,
    getAgentExecutions,
    getExecution,
    createAgentFromTemplate,
    getTemplates,
    loading,
    error
  };

  return (
    <AgentContext.Provider value={value}>
      {children}
    </AgentContext.Provider>
  );
};
