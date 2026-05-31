import { Agent, AgentExecution, ExecutionLog, AgentError, WorkflowStep, DataTransformation } from '../types/Agent';
import { BrowserWebScraper } from './BrowserWebScraper';
import { RealApiClient } from './RealApiClient';
import { RealDataProcessor } from './RealDataProcessor';

export class AgentEngine {
  private static instance: AgentEngine;
  private runningExecutions: Map<string, AgentExecution> = new Map();
  private executionLogs: Map<string, ExecutionLog[]> = new Map();
  private webScraper: BrowserWebScraper;
  private apiClient: RealApiClient;
  private dataProcessor: RealDataProcessor;

  private constructor() {
    this.webScraper = BrowserWebScraper.getInstance();
    this.apiClient = RealApiClient.getInstance();
    this.dataProcessor = RealDataProcessor.getInstance();
  }

  public static getInstance(): AgentEngine {
    if (!AgentEngine.instance) {
      AgentEngine.instance = new AgentEngine();
    }
    return AgentEngine.instance;
  }

  // Execute an agent
  public async executeAgent(agent: Agent, input?: any): Promise<AgentExecution> {
    const executionId = this.generateExecutionId();
    const execution: AgentExecution = {
      id: executionId,
      agentId: agent.id,
      status: 'pending',
      startTime: new Date().toISOString(),
      input,
      logs: [],
      errors: [],
      metrics: {
        memoryUsage: 0,
        cpuUsage: 0,
        networkRequests: 0,
        dataProcessed: 0,
        stepsCompleted: 0,
        totalSteps: agent.configuration.steps?.length || 0
      }
    };

    this.runningExecutions.set(executionId, execution);
    this.executionLogs.set(executionId, []);

    try {
      this.log(executionId, 'info', `Starting execution of agent: ${agent.name}`);
      
      // Update status to running
      execution.status = 'running';
      this.runningExecutions.set(executionId, execution);

      // Execute based on agent type
      const result = await this.executeByType(agent, execution, input);
      
      // Update execution with results
      execution.status = 'completed';
      execution.endTime = new Date().toISOString();
      execution.duration = new Date(execution.endTime).getTime() - new Date(execution.startTime).getTime();
      execution.output = result;

      this.log(executionId, 'info', `Agent execution completed successfully`);
      
    } catch (error) {
      execution.status = 'failed';
      execution.endTime = new Date().toISOString();
      execution.duration = new Date(execution.endTime).getTime() - new Date(execution.startTime).getTime();
      
      const agentError: AgentError = {
        id: this.generateErrorId(),
        timestamp: new Date().toISOString(),
        type: 'execution',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        details: { executionId, agentId: agent.id },
        stackTrace: error instanceof Error ? error.stack : undefined,
        resolved: false
      };
      
      execution.errors.push(agentError);
      this.log(executionId, 'error', `Agent execution failed: ${agentError.message}`);
    }

    this.runningExecutions.set(executionId, execution);
    return execution;
  }

  // Execute agent based on type
  private async executeByType(agent: Agent, execution: AgentExecution, input?: any): Promise<any> {
    switch (agent.type) {
      case 'web-scraper':
        return await this.executeWebScraper(agent, execution, input);
      case 'data-processor':
        return await this.executeDataProcessor(agent, execution, input);
      case 'api-integration':
        return await this.executeApiIntegration(agent, execution, input);
      case 'workflow-automation':
        return await this.executeWorkflowAutomation(agent, execution, input);
      case 'monitoring':
        return await this.executeMonitoring(agent, execution, input);
      case 'notification':
        return await this.executeNotification(agent, execution, input);
      default:
        throw new Error(`Unsupported agent type: ${agent.type}`);
    }
  }

  // Web Scraper Execution
  private async executeWebScraper(agent: Agent, execution: AgentExecution, input?: any): Promise<any> {
    const config = agent.configuration;
    const targetUrl = config.targetUrl || input?.url;
    
    if (!targetUrl) {
      throw new Error('Target URL is required for web scraper agent');
    }

    this.log(execution.id, 'info', `Starting web scraping of: ${targetUrl}`);

    try {
      // Use real web scraper
      const result = await this.webScraper.scrapeWebsite(agent, execution);
      
      this.log(execution.id, 'info', `Successfully extracted ${Object.keys(result.extractedData).length} data fields`);
      
      return result;
    } catch (error) {
      this.log(execution.id, 'error', `Web scraping failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  // Data Processor Execution
  private async executeDataProcessor(agent: Agent, execution: AgentExecution, input?: any): Promise<any> {
    this.log(execution.id, 'info', `Starting data processing`);

    try {
      // Use real data processor
      const result = await this.dataProcessor.processData(agent, execution, input);
      
      this.log(execution.id, 'info', `Data processing completed successfully`);
      
      return result;
    } catch (error) {
      this.log(execution.id, 'error', `Data processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  // API Integration Execution
  private async executeApiIntegration(agent: Agent, execution: AgentExecution, input?: any): Promise<any> {
    const config = agent.configuration;
    const endpoint = config.apiEndpoint;
    
    if (!endpoint) {
      throw new Error('API endpoint is required for API integration agent');
    }

    this.log(execution.id, 'info', `Starting API integration with: ${endpoint}`);

    try {
      // Use real API client
      const result = await this.apiClient.makeApiCall(agent, execution, input);
      
      this.log(execution.id, 'info', `API call completed successfully`);
      
      return result;
    } catch (error) {
      this.log(execution.id, 'error', `API integration failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  // Workflow Automation Execution
  private async executeWorkflowAutomation(agent: Agent, execution: AgentExecution, input?: any): Promise<any> {
    const config = agent.configuration;
    const steps = config.steps || [];

    this.log(execution.id, 'info', `Starting workflow automation with ${steps.length} steps`);

    try {
      let currentData = input || {};
      const results: any[] = [];

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        this.log(execution.id, 'info', `Executing step ${i + 1}: ${step.name}`);
        
        const stepResult = await this.executeWorkflowStep(step, currentData, execution);
        results.push(stepResult);
        currentData = stepResult;
        
        execution.metrics.stepsCompleted++;
      }

      this.log(execution.id, 'info', `Workflow automation completed successfully`);
      
      return {
        totalSteps: steps.length,
        completedSteps: results.length,
        results,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.log(execution.id, 'error', `Workflow automation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  // Monitoring Execution
  private async executeMonitoring(agent: Agent, execution: AgentExecution, input?: any): Promise<any> {
    this.log(execution.id, 'info', `Starting monitoring execution`);
    
    // Simulate monitoring checks
    const checks = [
      { name: 'System Health', status: 'healthy', value: 95 },
      { name: 'Memory Usage', status: 'warning', value: 78 },
      { name: 'CPU Usage', status: 'healthy', value: 45 },
      { name: 'Disk Space', status: 'healthy', value: 60 }
    ];

    return {
      checks,
      timestamp: new Date().toISOString(),
      overallStatus: 'healthy'
    };
  }

  // Notification Execution
  private async executeNotification(agent: Agent, execution: AgentExecution, input?: any): Promise<any> {
    this.log(execution.id, 'info', `Starting notification execution`);
    
    // Simulate notification sending
    const notification = {
      type: 'email',
      recipient: input?.email || 'user@example.com',
      subject: input?.subject || 'Agent Notification',
      message: input?.message || 'Your agent has completed execution',
      timestamp: new Date().toISOString()
    };

    return notification;
  }

  // Helper Methods
  private async executeWorkflowStep(step: WorkflowStep, data: any, execution: AgentExecution): Promise<any> {
    // Real workflow step execution
    switch (step.type) {
      case 'scrape':
        return await this.executeWebScraper({ ...execution, configuration: step.configuration } as any, execution, data);
      case 'process':
        return await this.executeDataProcessor({ ...execution, configuration: step.configuration } as any, execution, data);
      case 'api-call':
        return await this.executeApiIntegration({ ...execution, configuration: step.configuration } as any, execution, data);
      default:
        // For other step types, simulate basic execution
        await new Promise(resolve => setTimeout(resolve, 100));
        return {
          stepId: step.id,
          stepName: step.name,
          input: data,
          output: { ...data, [`${step.name}_processed`]: true },
          timestamp: new Date().toISOString()
        };
    }
  }

  private log(executionId: string, level: 'debug' | 'info' | 'warn' | 'error', message: string, data?: any): void {
    const log: ExecutionLog = {
      id: this.generateLogId(),
      timestamp: new Date().toISOString(),
      level,
      message,
      data
    };

    const logs = this.executionLogs.get(executionId) || [];
    logs.push(log);
    this.executionLogs.set(executionId, logs);

    // Also add to execution
    const execution = this.runningExecutions.get(executionId);
    if (execution) {
      execution.logs.push(log);
    }
  }

  private generateExecutionId(): string {
    return `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateErrorId(): string {
    return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateLogId(): string {
    return `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Public methods for monitoring
  public getRunningExecutions(): AgentExecution[] {
    return Array.from(this.runningExecutions.values());
  }

  public getExecutionLogs(executionId: string): ExecutionLog[] {
    return this.executionLogs.get(executionId) || [];
  }

  public getExecution(executionId: string): AgentExecution | undefined {
    return this.runningExecutions.get(executionId);
  }

  public cancelExecution(executionId: string): boolean {
    const execution = this.runningExecutions.get(executionId);
    if (execution && execution.status === 'running') {
      execution.status = 'cancelled';
      execution.endTime = new Date().toISOString();
      this.runningExecutions.set(executionId, execution);
      return true;
    }
    return false;
  }

  public async cleanup(): Promise<void> {
    await this.webScraper.close();
  }
}
