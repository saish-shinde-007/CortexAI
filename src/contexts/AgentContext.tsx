import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Agent, WorkflowStep } from '../types/Agent';
import { AgentEngine } from '../services/AgentEngine';
interface AgentContextType {
  agents: Agent[];
  currentAgent: Agent | null;
  setCurrentAgent: (agent: Agent | null) => void;
  createAgent: (name: string, description: string, type?: string, customConfig?: any) => Agent;
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  deleteAgent: (id: string) => void;
  addWorkflowStep: (agentId: string, step: Omit<WorkflowStep, 'id'>) => void;
  updateWorkflowStep: (agentId: string, stepId: string, updates: Partial<WorkflowStep>) => void;
  deleteWorkflowStep: (agentId: string, stepId: string) => void;
  runAgent: (agentId: string) => Promise<any>;
  stopAgent: (agentId: string) => void;
  loading: boolean;
}

const AgentContext = createContext<AgentContextType | undefined>(undefined);

export const useAgent = () => {
  const context = useContext(AgentContext);
  if (context === undefined) {
    throw new Error('useAgent must be used within an AgentProvider');
  }
  return context;
};

interface AgentProviderProps {
  children: ReactNode;
}

export const AgentProvider: React.FC<AgentProviderProps> = ({ children }) => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [currentAgent, setCurrentAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load agents from localStorage
    const savedAgents = localStorage.getItem('cortex_agents');
    console.log('Loading agents from localStorage:', savedAgents);
    if (savedAgents) {
      const parsedAgents = JSON.parse(savedAgents);
      console.log('Parsed agents:', parsedAgents);
      setAgents(parsedAgents);
    } else {
      console.log('No saved agents, creating default agents');
      // Initialize with default agents if none exist
      const defaultAgents: Agent[] = [
        {
          id: 'default-web-scraper',
          name: 'Real Web Scraper',
          description: 'Scrapes real data from websites using browser APIs',
          type: 'web-scraper',
          status: 'draft',
          configuration: {
            targetUrl: 'https://httpbin.org/html',
            selectors: {
              title: 'h1',
              content: 'p',
              links: 'a'
            },
            waitTime: 2000,
            retryAttempts: 3
          },
          capabilities: [],
          metrics: {
            totalRuns: 0,
            successfulRuns: 0,
            failedRuns: 0,
            averageExecutionTime: 0,
            successRate: 0,
            dataProcessed: 0,
            errors: []
          },
          workflow: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          version: '1.0.0',
          tags: ['real-scraping', 'web', 'browser'],
          isActive: false
        },
        {
          id: 'default-api-client',
          name: 'Real API Client',
          description: 'Makes real HTTP requests to APIs',
          type: 'api-integration',
          status: 'draft',
          configuration: {
            apiEndpoint: 'https://jsonplaceholder.typicode.com/posts/1',
            apiMethod: 'GET',
            apiHeaders: {
              'Content-Type': 'application/json'
            },
            timeout: 10000,
            retryAttempts: 3
          },
          capabilities: [],
          metrics: {
            totalRuns: 0,
            successfulRuns: 0,
            failedRuns: 0,
            averageExecutionTime: 0,
            successRate: 0,
            dataProcessed: 0,
            errors: []
          },
          workflow: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          version: '1.0.0',
          tags: ['api', 'http', 'real-requests'],
          isActive: false
        }
      ];
      console.log('Setting default agents:', defaultAgents);
      setAgents(defaultAgents);
    }
  }, []);

  useEffect(() => {
    // Save agents to localStorage
    localStorage.setItem('cortex_agents', JSON.stringify(agents));
  }, [agents]);

  const createAgent = (name: string, description: string, type: string = 'custom', customConfig?: any): Agent => {
    console.log('Creating agent:', { name, description, type, customConfig });
    
    const baseConfig = getDefaultConfiguration(type);
    const finalConfig = customConfig ? { ...baseConfig, ...customConfig } : baseConfig;
    
    const newAgent: Agent = {
      id: uuidv4(),
      name,
      description,
      type: type as any,
      status: 'draft',
      configuration: finalConfig,
      capabilities: [],
      metrics: {
        totalRuns: 0,
        successfulRuns: 0,
        failedRuns: 0,
        averageExecutionTime: 0,
        successRate: 0,
        dataProcessed: 0,
        errors: []
      },
      workflow: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: '1.0.0',
      tags: getDefaultTags(type),
      isActive: false
    };

    console.log('New agent created:', newAgent);
    setAgents(prev => {
      const updated = [...prev, newAgent];
      console.log('Updated agents list:', updated);
      return updated;
    });
    return newAgent;
  };

  const getDefaultConfiguration = (type: string) => {
    switch (type) {
      case 'web-scraper':
        return {
          targetUrl: 'https://httpbin.org/html',
          selectors: {
            title: 'h1',
            content: 'p',
            links: 'a'
          },
          waitTime: 2000,
          retryAttempts: 3,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        };
      case 'api-integration':
        return {
          apiEndpoint: 'https://jsonplaceholder.typicode.com/posts/1',
          apiMethod: 'GET' as const,
          apiHeaders: {
            'Content-Type': 'application/json'
          },
          timeout: 10000,
          retryAttempts: 3
        };
      case 'data-processor':
        return {
          inputFormat: 'json' as const,
          outputFormat: 'json' as const,
          transformations: [
            {
              id: 'format-title',
              type: 'map' as const,
              field: 'title',
              operation: 'uppercase'
            }
          ],
          validationRules: [
            {
              field: 'title',
              type: 'required' as const,
              message: 'Title is required'
            }
          ]
        };
      default:
        return {};
    }
  };

  const getDefaultTags = (type: string) => {
    switch (type) {
      case 'web-scraper':
        return ['web-scraping', 'data-extraction', 'browser'];
      case 'api-integration':
        return ['api', 'http', 'integration'];
      case 'data-processor':
        return ['data-processing', 'transformation', 'validation'];
      default:
        return ['custom'];
    }
  };

  const updateAgent = (id: string, updates: Partial<Agent>) => {
    setAgents(prev => prev.map(agent => 
      agent.id === id 
        ? { ...agent, ...updates, updatedAt: new Date().toISOString() }
        : agent
    ));
    
    if (currentAgent?.id === id) {
      setCurrentAgent(prev => prev ? { ...prev, ...updates, updatedAt: new Date().toISOString() } : null);
    }
  };

  const deleteAgent = (id: string) => {
    setAgents(prev => prev.filter(agent => agent.id !== id));
    if (currentAgent?.id === id) {
      setCurrentAgent(null);
    }
  };

  const addWorkflowStep = (agentId: string, step: Omit<WorkflowStep, 'id'>) => {
    const newStep: WorkflowStep = {
      ...step,
      id: uuidv4(),
    };

    setAgents(prev => prev.map(agent => 
      agent.id === agentId 
        ? { ...agent, workflow: [...agent.workflow, newStep], updatedAt: new Date().toISOString() }
        : agent
    ));

    if (currentAgent?.id === agentId) {
      setCurrentAgent(prev => prev ? { 
        ...prev, 
        workflow: [...prev.workflow, newStep], 
        updatedAt: new Date().toISOString() 
      } : null);
    }
  };

  const updateWorkflowStep = (agentId: string, stepId: string, updates: Partial<WorkflowStep>) => {
    setAgents(prev => prev.map(agent => 
      agent.id === agentId 
        ? { 
            ...agent, 
            workflow: agent.workflow.map(step => 
              step.id === stepId ? { ...step, ...updates } : step
            ),
            updatedAt: new Date().toISOString()
          }
        : agent
    ));

    if (currentAgent?.id === agentId) {
      setCurrentAgent(prev => prev ? { 
        ...prev, 
        workflow: prev.workflow.map(step => 
          step.id === stepId ? { ...step, ...updates } : step
        ),
        updatedAt: new Date().toISOString()
      } : null);
    }
  };

  const deleteWorkflowStep = (agentId: string, stepId: string) => {
    setAgents(prev => prev.map(agent => 
      agent.id === agentId 
        ? { 
            ...agent, 
            workflow: agent.workflow.filter(step => step.id !== stepId),
            updatedAt: new Date().toISOString()
          }
        : agent
    ));

    if (currentAgent?.id === agentId) {
      setCurrentAgent(prev => prev ? { 
        ...prev, 
        workflow: prev.workflow.filter(step => step.id !== stepId),
        updatedAt: new Date().toISOString()
      } : null);
    }
  };

  const runAgent = async (agentId: string): Promise<any> => {
    setLoading(true);
    const agent = agents.find(a => a.id === agentId);
    if (!agent) {
      setLoading(false);
      throw new Error('Agent not found');
    }

    // Update agent status to running
    updateAgent(agentId, { status: 'running', lastRunAt: new Date().toISOString() });

    try {
      const startTime = Date.now();
      let result: any = null;

      // Use the real AgentEngine to execute the agent
      const agentEngine = AgentEngine.getInstance();
      const execution = await agentEngine.executeAgent(agent);
      
      // Extract the result from the execution
      result = execution.output || {
        status: execution.status,
        message: execution.status === 'completed' ? 'Agent executed successfully' : 'Agent execution failed',
        timestamp: execution.endTime || new Date().toISOString(),
        logs: execution.logs,
        metrics: execution.metrics
      };

      const executionTime = Date.now() - startTime;

      // Update agent metrics
      updateAgent(agentId, {
        status: 'completed',
        metrics: {
          ...agent.metrics,
          totalRuns: agent.metrics.totalRuns + 1,
          successfulRuns: agent.metrics.successfulRuns + 1,
          successRate: ((agent.metrics.successfulRuns + 1) / (agent.metrics.totalRuns + 1)) * 100,
          averageExecutionTime: (agent.metrics.averageExecutionTime + executionTime) / 2,
          dataProcessed: agent.metrics.dataProcessed + (result ? 1 : 0),
        }
      });

      setLoading(false);
      return result;
    } catch (error) {
      console.error('Error running agent:', error);
      updateAgent(agentId, { 
        status: 'error',
        metrics: {
          ...agent.metrics,
          totalRuns: agent.metrics.totalRuns + 1,
          failedRuns: agent.metrics.failedRuns + 1,
          successRate: (agent.metrics.successfulRuns / (agent.metrics.totalRuns + 1)) * 100,
          errors: [...agent.metrics.errors, {
            id: Date.now().toString(),
            message: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString(),
            type: 'execution',
            resolved: false
          }]
        }
      });
      setLoading(false);
      throw error;
    }
  };

  const stopAgent = (agentId: string) => {
    updateAgent(agentId, { status: 'paused', isActive: false });
  };

  const value: AgentContextType = {
    agents,
    currentAgent,
    setCurrentAgent,
    createAgent,
    updateAgent,
    deleteAgent,
    addWorkflowStep,
    updateWorkflowStep,
    deleteWorkflowStep,
    runAgent,
    stopAgent,
    loading,
  };

  return (
    <AgentContext.Provider value={value}>
      {children}
    </AgentContext.Provider>
  );
};
