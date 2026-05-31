import { Agent, WorkflowStep } from '../types/Agent';
import { AgentExecution, ExecutionLog, AgentError } from '../types/Agent';
import { BrowserWebScraper } from './BrowserWebScraper';
import { RealApiClient } from './RealApiClient';
import { RealDataProcessor } from './RealDataProcessor';
import { ProductionNotificationService } from './ProductionNotificationService';
import { ProductionMonitoringService } from './ProductionMonitoringService';
import { ProductionDatabaseService } from './ProductionDatabaseService';

export class ProductionAgentEngine {
  private static instance: ProductionAgentEngine;
  private webScraper: BrowserWebScraper;
  private apiClient: RealApiClient;
  private dataProcessor: RealDataProcessor;
  private notificationService: ProductionNotificationService;
  private monitoringService: ProductionMonitoringService;
  private databaseService: ProductionDatabaseService;

  private constructor() {
    this.webScraper = BrowserWebScraper.getInstance();
    this.apiClient = RealApiClient.getInstance();
    this.dataProcessor = RealDataProcessor.getInstance();
    this.notificationService = ProductionNotificationService.getInstance();
    this.monitoringService = ProductionMonitoringService.getInstance();
    this.databaseService = ProductionDatabaseService.getInstance();
  }

  public static getInstance(): ProductionAgentEngine {
    if (!ProductionAgentEngine.instance) {
      ProductionAgentEngine.instance = new ProductionAgentEngine();
    }
    return ProductionAgentEngine.instance;
  }

  public async executeAgent(agent: Agent): Promise<AgentExecution> {
    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const startTime = new Date().toISOString();
    
    const execution: AgentExecution = {
      id: executionId,
      agentId: agent.id,
      status: 'running',
      startTime,
      endTime: undefined,
      duration: undefined,
      logs: [],
      errors: [],
      output: null,
      metrics: {
        memoryUsage: 0,
        cpuUsage: 0,
        networkRequests: 0,
        dataProcessed: 0,
        stepsCompleted: 0,
        totalSteps: agent.workflow.length
      }
    };

    try {
      // Initialize database
      await this.databaseService.initialize();
      
      // Save initial execution
      await this.databaseService.saveExecution(execution);
      
      // Add start log
      this.addLog(execution, 'info', `Starting execution of agent "${agent.name}"`);
      
      // Execute workflow steps
      const results = await this.executeWorkflow(agent, execution);
      
      // Process results
      const processedResults = await this.processResults(agent, execution, results);
      
      // Update execution
      execution.status = 'completed';
      execution.endTime = new Date().toISOString();
      execution.duration = new Date(execution.endTime).getTime() - new Date(execution.startTime).getTime();
      execution.output = processedResults;
      execution.metrics.stepsCompleted = agent.workflow.length;
      // Update metrics
      execution.metrics.stepsCompleted = agent.workflow.length;
      
      // Add completion log
      this.addLog(execution, 'info', `Agent execution completed successfully in ${(execution.duration / 1000).toFixed(2)}s`);
      
      // Send notifications
      await this.sendNotifications(agent, execution);
      
      // Perform monitoring
      await this.performMonitoring(agent, execution);
      
      // Save final execution
      await this.databaseService.saveExecution(execution);
      
      return execution;
      
    } catch (error) {
      // Handle execution failure
      execution.status = 'failed';
      execution.endTime = new Date().toISOString();
      execution.duration = new Date(execution.endTime).getTime() - new Date(execution.startTime).getTime();
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      this.addError(execution, 'execution', errorMessage, { error: errorMessage });
      
      // Add failure log
      this.addLog(execution, 'error', `Agent execution failed: ${errorMessage}`);
      
      // Send failure notifications
      await this.sendFailureNotifications(agent, execution);
      
      // Save failed execution
      await this.databaseService.saveExecution(execution);
      
      throw error;
    }
  }

  private async executeWorkflow(agent: Agent, execution: AgentExecution): Promise<any[]> {
    const results: any[] = [];
    
    for (let i = 0; i < agent.workflow.length; i++) {
      const step = agent.workflow[i];
      const stepStartTime = Date.now();
      
      try {
        this.addLog(execution, 'info', `Executing step ${i + 1}: ${step.type}`);
        
        const stepResult = await this.executeStep(step, agent, execution);
        results.push(stepResult);
        
        const stepDuration = Date.now() - stepStartTime;
        this.addLog(execution, 'info', `Step ${i + 1} completed in ${stepDuration}ms`);
        
        // Update metrics
        execution.metrics.stepsCompleted = i + 1;
        
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown step error';
        this.addError(execution, 'execution', errorMessage, { 
          stepIndex: i, 
          stepType: step.type,
          error: errorMessage 
        });
        
        this.addLog(execution, 'error', `Step ${i + 1} failed: ${errorMessage}`);
        
        // Decide whether to continue or fail
        if (step.required !== false) {
          throw error;
        }
      }
    }
    
    return results;
  }

  private async executeStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    switch (step.type) {
      case 'navigate':
        return await this.executeNavigateStep(step, agent, execution);
      
      case 'click':
        return await this.executeClickStep(step, agent, execution);
      
      case 'input':
        return await this.executeInputStep(step, agent, execution);
      
      case 'extract':
        return await this.executeExtractStep(step, agent, execution);
      
      case 'wait':
        return await this.executeWaitStep(step, agent, execution);
      
      case 'api_call':
        return await this.executeApiCallStep(step, agent, execution);
      
      case 'data_process':
        return await this.executeDataProcessStep(step, agent, execution);
      
      case 'notification':
        return await this.executeNotificationStep(step, agent, execution);
      
      case 'monitoring':
        return await this.executeMonitoringStep(step, agent, execution);
      
      case 'conditional':
        return await this.executeConditionalStep(step, agent, execution);
      
      case 'loop':
        return await this.executeLoopStep(step, agent, execution);
      
      default:
        throw new Error(`Unknown step type: ${step.type}`);
    }
  }

  private async executeNavigateStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    const url = step.config?.url;
    if (!url) {
      throw new Error('URL is required for navigate step');
    }
    
    this.addLog(execution, 'info', `Navigating to: ${url}`);
    
    // Create a temporary agent with the URL for navigation
    const navAgent: Agent = {
      ...agent,
      configuration: {
        ...agent.configuration,
        targetUrl: url
      }
    };
    
    const result = await this.webScraper.scrapeWebsite(navAgent, execution);
    
    this.addLog(execution, 'info', `Successfully navigated to: ${url}`);
    return result;
  }

  private async executeClickStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    const selector = step.config?.selector;
    if (!selector) {
      throw new Error('Selector is required for click step');
    }
    
    this.addLog(execution, 'info', `Clicking element: ${selector}`);
    
    // Use real web scraper for clicking
    const result = await this.webScraper.clickElement(selector, agent, execution);
    
    this.addLog(execution, 'info', `Successfully clicked element: ${selector}`);
    return result;
  }

  private async executeInputStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    const selector = step.config?.selector;
    const value = step.config?.value;
    
    if (!selector || value === undefined) {
      throw new Error('Selector and value are required for input step');
    }
    
    this.addLog(execution, 'info', `Inputting "${value}" into: ${selector}`);
    
    // Use real web scraper for input
    const result = await this.webScraper.inputText(selector, value, agent, execution);
    
    this.addLog(execution, 'info', `Successfully inputted value into: ${selector}`);
    return result;
  }

  private async executeExtractStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    const selectors = step.config?.selectors || {};
    
    this.addLog(execution, 'info', `Extracting data with selectors: ${Object.keys(selectors).join(', ')}`);
    
    // Create agent with custom selectors for extraction
    const extractAgent: Agent = {
      ...agent,
      configuration: {
        ...agent.configuration,
        selectors: selectors
      }
    };
    
    const result = await this.webScraper.scrapeWebsite(extractAgent, execution);
    
    this.addLog(execution, 'info', `Successfully extracted data`);
    return result;
  }

  private async executeWaitStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    const duration = step.config?.duration || 1000;
    
    this.addLog(execution, 'info', `Waiting for ${duration}ms`);
    
    await new Promise(resolve => setTimeout(resolve, duration));
    
    this.addLog(execution, 'info', `Wait completed`);
    return { action: 'wait', duration, success: true };
  }

  private async executeApiCallStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    this.addLog(execution, 'info', `Making API call`);
    
    // Create agent with API configuration from step
    const apiAgent: Agent = {
      ...agent,
      configuration: {
        ...agent.configuration,
        apiEndpoint: step.config?.endpoint || agent.configuration.apiEndpoint,
        apiMethod: step.config?.method || agent.configuration.apiMethod,
        apiHeaders: step.config?.headers || agent.configuration.apiHeaders,
        apiBody: step.config?.body || agent.configuration.apiBody
      }
    };
    
    const result = await this.apiClient.makeApiCall(apiAgent, execution);
    
    this.addLog(execution, 'info', `API call completed with status: ${result.status}`);
    return result;
  }

  private async executeDataProcessStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    const inputData = step.config?.inputData;
    
    this.addLog(execution, 'info', `Processing data`);
    
    // Create agent with data processing configuration from step
    const processAgent: Agent = {
      ...agent,
      configuration: {
        ...agent.configuration,
        inputFormat: step.config?.inputFormat || agent.configuration.inputFormat,
        outputFormat: step.config?.outputFormat || agent.configuration.outputFormat,
        transformations: step.config?.transformations || agent.configuration.transformations,
        validationRules: step.config?.validationRules || agent.configuration.validationRules
      }
    };
    
    const result = await this.dataProcessor.processData(processAgent, execution, inputData);
    
    this.addLog(execution, 'info', `Data processing completed`);
    return result;
  }

  private async executeNotificationStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    this.addLog(execution, 'info', `Sending notification`);
    
    // Use notification service
    const result = await this.notificationService.sendNotification(agent, execution, step.config);
    
    this.addLog(execution, 'info', `Notification sent successfully`);
    return result;
  }

  private async executeMonitoringStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    this.addLog(execution, 'info', `Performing monitoring check`);
    
    // Use monitoring service
    const result = await this.monitoringService.monitorSystem(agent, execution);
    
    this.addLog(execution, 'info', `Monitoring check completed`);
    return result;
  }

  private async executeConditionalStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    const condition = step.config?.condition;
    const trueSteps = step.config?.trueSteps || [];
    const falseSteps = step.config?.falseSteps || [];
    
    this.addLog(execution, 'info', `Evaluating condition: ${condition}`);
    
    // Evaluate condition (simplified)
    const conditionResult = this.evaluateCondition(condition, execution);
    
    const stepsToExecute = conditionResult ? trueSteps : falseSteps;
    const results: any[] = [];
    
    for (const subStep of stepsToExecute) {
      const result = await this.executeStep(subStep, agent, execution);
      results.push(result);
    }
    
    this.addLog(execution, 'info', `Conditional execution completed: ${conditionResult ? 'true' : 'false'} branch`);
    return { condition, result: conditionResult, executedSteps: results };
  }

  private async executeLoopStep(step: WorkflowStep, agent: Agent, execution: AgentExecution): Promise<any> {
    const loopSteps = step.config?.steps || [];
    const maxIterations = step.config?.maxIterations || 10;
    const condition = step.config?.condition;
    
    this.addLog(execution, 'info', `Starting loop with max ${maxIterations} iterations`);
    
    const results: any[] = [];
    let iteration = 0;
    
    while (iteration < maxIterations) {
      if (condition && !this.evaluateCondition(condition, execution)) {
        break;
      }
      
      this.addLog(execution, 'info', `Loop iteration ${iteration + 1}`);
      
      const iterationResults: any[] = [];
      for (const subStep of loopSteps) {
        const result = await this.executeStep(subStep, agent, execution);
        iterationResults.push(result);
      }
      
      results.push(iterationResults);
      iteration++;
    }
    
    this.addLog(execution, 'info', `Loop completed after ${iteration} iterations`);
    return { iterations: iteration, results };
  }

  private evaluateCondition(condition: string, execution: AgentExecution): boolean {
    // Simplified condition evaluation
    // In production, this would use a proper expression evaluator
    try {
      // Replace variables with actual values
      let evaluatedCondition = condition;
      evaluatedCondition = evaluatedCondition.replace(/\{status\}/g, execution.status);
      evaluatedCondition = evaluatedCondition.replace(/\{duration\}/g, execution.duration?.toString() || '0');
      
      // Simple evaluation (in production, use a safe expression evaluator)
      return eval(evaluatedCondition);
    } catch (error) {
      this.addLog(execution, 'warn', `Failed to evaluate condition: ${condition}`);
      return false;
    }
  }

  private async processResults(agent: Agent, execution: AgentExecution, results: any[]): Promise<any> {
    this.addLog(execution, 'info', `Processing ${results.length} step results`);
    
    // Combine all results
    const combinedResults = {
      agent: {
        id: agent.id,
        name: agent.name,
        type: agent.type
      },
      execution: {
        id: execution.id,
        status: execution.status,
        duration: execution.duration,
        startTime: execution.startTime,
        endTime: execution.endTime
      },
      results: results,
      summary: {
        totalSteps: results.length,
        successfulSteps: results.filter(r => r.success !== false).length,
        failedSteps: results.filter(r => r.success === false).length
      }
    };
    
    this.addLog(execution, 'info', `Results processing completed`);
    return combinedResults;
  }

  private async sendNotifications(agent: Agent, execution: AgentExecution): Promise<void> {
    try {
      await this.notificationService.sendNotification(agent, execution, {
        type: 'email',
        subject: `Agent ${agent.name} completed successfully`,
        message: `Agent execution completed in ${(execution.duration! / 1000).toFixed(2)}s`
      });
    } catch (error) {
      this.addLog(execution, 'warn', `Failed to send success notification: ${error}`);
    }
  }

  private async sendFailureNotifications(agent: Agent, execution: AgentExecution): Promise<void> {
    try {
      await this.notificationService.sendNotification(agent, execution, {
        type: 'email',
        subject: `Agent ${agent.name} failed`,
        message: `Agent execution failed after ${(execution.duration! / 1000).toFixed(2)}s. Check logs for details.`
      });
    } catch (error) {
      this.addLog(execution, 'warn', `Failed to send failure notification: ${error}`);
    }
  }

  private async performMonitoring(agent: Agent, execution: AgentExecution): Promise<void> {
    try {
      await this.monitoringService.monitorSystem(agent, execution);
    } catch (error) {
      this.addLog(execution, 'warn', `Monitoring check failed: ${error}`);
    }
  }

  private addLog(execution: AgentExecution, level: 'error' | 'debug' | 'info' | 'warn', message: string, data?: any): void {
    const log: ExecutionLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      level,
      message,
      timestamp: new Date().toISOString(),
      data
    };
    
    execution.logs.push(log);
  }

  private addError(execution: AgentExecution, type: 'custom' | 'execution' | 'validation' | 'network' | 'timeout', message: string, details?: any): void {
    const error: AgentError = {
      id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      message,
      timestamp: new Date().toISOString(),
      details,
      resolved: false
    };
    
    execution.errors.push(error);
  }

  // Public methods for external use
  public async getExecution(executionId: string): Promise<AgentExecution | null> {
    await this.databaseService.initialize();
    return await this.databaseService.getExecution(executionId);
  }

  public async getAgentExecutions(agentId: string): Promise<AgentExecution[]> {
    await this.databaseService.initialize();
    return await this.databaseService.getAgentExecutions(agentId);
  }

  public async getAllExecutions(): Promise<AgentExecution[]> {
    await this.databaseService.initialize();
    return await this.databaseService.getAllExecutions();
  }

  public async cleanup(): Promise<void> {
    await this.webScraper.close();
  }
}
