// Agent Types and Interfaces
export interface Agent {
  id: string;
  name: string;
  description: string;
  type: AgentType;
  status: AgentStatus;
  configuration: AgentConfiguration;
  capabilities: AgentCapability[];
  metrics: AgentMetrics;
  workflow: WorkflowStep[];
  createdAt: string;
  updatedAt: string;
  lastRunAt?: string;
  nextRunAt?: string;
  version: string;
  tags: string[];
  isActive: boolean;
  // Additional properties for UI compatibility
  successRate?: number;
  avgDuration?: number;
  stealth?: {
    enabled: boolean;
    userAgent: string;
    proxy: string;
    captchaSolver: boolean;
    fingerprinting: boolean;
  };
  monitoring?: {
    enabled: boolean;
    alerts: boolean;
    logs: boolean;
    metrics: boolean;
  };
}

export type AgentType = 
  | 'web-scraper'
  | 'data-processor'
  | 'api-integration'
  | 'workflow-automation'
  | 'monitoring'
  | 'notification'
  | 'human-like-automation'
  | 'authentication-agent'
  | 'navigation-agent'
  | 'data-ingestion-agent'
  | 'custom';

export type AgentStatus = 
  | 'draft'
  | 'active'
  | 'paused'
  | 'error'
  | 'running'
  | 'completed'
  | 'failed';

export interface AgentConfiguration {
  // Web Scraper Configuration
  targetUrl?: string;
  selectors?: Record<string, string>;
  waitTime?: number;
  retryAttempts?: number;
  userAgent?: string;
  headers?: Record<string, string>;
  
  // Data Processing Configuration
  inputFormat?: 'json' | 'csv' | 'xml' | 'html' | 'text';
  outputFormat?: 'json' | 'csv' | 'xml' | 'html' | 'text';
  transformations?: DataTransformation[];
  validationRules?: ValidationRule[];
  
  // API Integration Configuration
  apiEndpoint?: string;
  apiMethod?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  apiHeaders?: Record<string, string>;
  apiBody?: any;
  authentication?: AuthenticationConfig;
  
  // Workflow Configuration
  steps?: WorkflowStep[];
  triggers?: Trigger[];
  conditions?: Condition[];
  
  // Notification Configuration
  notificationRecipient?: string;
  notificationSubject?: string;
  notificationMessage?: string;
  notificationPriority?: string;
  webhookUrl?: string;
  slackWebhook?: string;
  discordWebhook?: string;
  
  // Stealth Configuration
  stealth?: {
    enabled: boolean;
    randomizeUserAgent: boolean;
    proxyRotation: boolean;
    captchaSolver: boolean;
    fingerprinting: boolean;
  };
  
  // Human-like Automation Configuration
  humanLike?: {
    enabled: boolean;
    behaviorSimulation: boolean;
    randomDelays: boolean;
    mouseMovements: boolean;
    keyboardTyping: boolean;
    scrollBehavior: boolean;
    clickPatterns: boolean;
  };
  
  // Navigation Configuration
  navigation?: {
    enabled: boolean;
    maxDepth?: number;
    followRedirects?: boolean;
    handlePopups?: boolean;
    waitForElements?: boolean;
    scrollToBottom?: boolean;
    takeScreenshots?: boolean;
    recordVideo?: boolean;
  };
  
  // Data Ingestion Configuration
  dataIngestion?: {
    enabled: boolean;
    apiEndpoint?: string;
    format: 'json' | 'csv' | 'xml' | 'form-data';
    batchSize?: number;
    retryPolicy?: {
      maxRetries: number;
      backoffStrategy: 'linear' | 'exponential';
      baseDelay: number;
    };
    validation?: {
      required: string[];
      schema?: any;
    };
  };
  
  // General Configuration
  schedule?: ScheduleConfig;
  timeout?: number;
  maxRetries?: number;
  errorHandling?: ErrorHandlingConfig;
  logging?: LoggingConfig;
}

export interface DataTransformation {
  id: string;
  type: 'map' | 'filter' | 'reduce' | 'format' | 'validate' | 'custom';
  field: string;
  operation: string;
  parameters?: Record<string, any>;
}

export interface ValidationRule {
  field: string;
  type: 'required' | 'email' | 'url' | 'number' | 'date' | 'regex' | 'custom';
  message: string;
  parameters?: Record<string, any>;
}

export interface AuthenticationConfig {
  type: 'none' | 'basic' | 'bearer' | 'api-key' | 'oauth2' | 'custom';
  credentials?: Record<string, string>;
}

export interface WorkflowStep {
  id: string;
  name: string;
  type: 'scrape' | 'process' | 'api-call' | 'condition' | 'loop' | 'delay' | 'custom' | 'navigate' | 'click' | 'input' | 'extract' | 'wait' | 'api_call' | 'data_process' | 'notification' | 'monitoring' | 'conditional';
  description?: string;
  configuration: Record<string, any>;
  config?: Record<string, any>;
  nextStep?: string;
  errorStep?: string;
  timeout?: number;
  position?: { x: number; y: number };
  status?: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  result?: any;
  error?: string;
  duration?: number;
  required?: boolean;
}

export interface Trigger {
  type: 'schedule' | 'webhook' | 'file' | 'database' | 'api' | 'manual';
  configuration: Record<string, any>;
}

export interface Condition {
  field: string;
  operator: 'equals' | 'not-equals' | 'contains' | 'greater-than' | 'less-than' | 'exists' | 'custom';
  value: any;
  nextStep?: string;
}

export interface ScheduleConfig {
  type: 'once' | 'interval' | 'cron' | 'webhook';
  value: string; // cron expression, interval in ms, etc.
  timezone?: string;
  startDate?: string;
  endDate?: string;
}

export interface ErrorHandlingConfig {
  strategy: 'retry' | 'skip' | 'stop' | 'notify' | 'custom';
  maxRetries?: number;
  retryDelay?: number;
  notificationEmails?: string[];
  customHandler?: string;
}

export interface LoggingConfig {
  level: 'debug' | 'info' | 'warn' | 'error';
  enabled: boolean;
  retentionDays?: number;
  includeData?: boolean;
}

export interface AgentCapability {
  id: string;
  name: string;
  description: string;
  type: 'input' | 'output' | 'processing' | 'integration';
  supportedFormats?: string[];
  parameters?: Record<string, any>;
}

export interface AgentMetrics {
  totalRuns: number;
  successfulRuns: number;
  failedRuns: number;
  averageExecutionTime: number;
  lastExecutionTime?: number;
  successRate: number;
  dataProcessed: number;
  errors: AgentError[];
}

export interface AgentError {
  id: string;
  timestamp: string;
  type: 'execution' | 'validation' | 'network' | 'timeout' | 'custom';
  message: string;
  details?: Record<string, any>;
  stackTrace?: string;
  resolved: boolean;
}

export interface AgentExecution {
  id: string;
  agentId: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  startTime: string;
  endTime?: string;
  duration?: number;
  input?: any;
  output?: any;
  logs: ExecutionLog[];
  errors: AgentError[];
  metrics: ExecutionMetrics;
}

export interface ExecutionLog {
  id: string;
  timestamp: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  data?: any;
  step?: string;
}

export interface ExecutionMetrics {
  memoryUsage: number;
  cpuUsage: number;
  networkRequests: number;
  dataProcessed: number;
  stepsCompleted: number;
  totalSteps: number;
}

// Agent Templates
export interface AgentTemplate {
  id: string;
  name: string;
  description: string;
  type: AgentType;
  category: string;
  configuration: Partial<AgentConfiguration>;
  capabilities: AgentCapability[];
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number; // in minutes
}

// Agent Marketplace
export interface AgentMarketplaceItem {
  id: string;
  name: string;
  description: string;
  author: string;
  version: string;
  price: number;
  currency: 'USD' | 'EUR' | 'GBP';
  rating: number;
  downloads: number;
  tags: string[];
  template: AgentTemplate;
  reviews: AgentReview[];
  createdAt: string;
  updatedAt: string;
}

// Human-like Operation Types
export type HumanOperationType = 
  | 'click'
  | 'type'
  | 'scroll'
  | 'wait'
  | 'navigate'
  | 'authenticate'
  | 'login'
  | 'logout'
  | 'ai_login'
  | 'ai_logout'
  | 'ai_authenticate'
  | 'ai_detect_login'
  | 'ai_fill_credentials'
  | 'extract'
  | 'upload'
  | 'download'
  | 'screenshot'
  | 'record';

export interface HumanOperation {
  id: string;
  type: HumanOperationType;
  target?: string; // CSS selector, XPath, or text
  value?: string; // text to type, URL to navigate to
  options?: {
    delay?: number;
    timeout?: number;
    retries?: number;
    humanLike?: boolean;
    screenshot?: boolean;
    waitFor?: string; // element to wait for
    scrollTo?: boolean;
    clickCount?: number;
    modifiers?: string[]; // Ctrl, Alt, Shift, etc.
    credentials?: {
      username?: string;
      password?: string;
      apiKey?: string;
      token?: string;
      email?: string;
    };
  };
  description?: string;
  expectedResult?: string;
}

export interface AuthenticationFlow {
  id: string;
  name: string;
  type: 'login' | 'oauth' | 'api-key' | 'session' | 'custom';
  steps: HumanOperation[];
  credentials: {
    username?: string;
    password?: string;
    apiKey?: string;
    token?: string;
    clientId?: string;
    clientSecret?: string;
  };
  validation: {
    successSelector?: string;
    errorSelector?: string;
    successUrl?: string;
    errorUrl?: string;
  };
}

export interface NavigationFlow {
  id: string;
  name: string;
  startUrl: string;
  steps: HumanOperation[];
  dataExtraction: {
    selectors: Record<string, string>;
    format: 'json' | 'csv' | 'xml' | 'html';
    validation?: ValidationRule[];
  };
  pagination?: {
    nextButton?: string;
    maxPages?: number;
    scrollToLoad?: boolean;
  };
}

export interface DataIngestionFlow {
  id: string;
  name: string;
  apiEndpoint: string;
  format: 'json' | 'csv' | 'xml' | 'form-data';
  authentication?: {
    type: 'bearer' | 'api-key' | 'basic' | 'oauth';
    credentials: Record<string, string>;
  };
  transformation?: {
    mapping: Record<string, string>;
    filters: Array<{
      field: string;
      operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'regex';
      value: string;
    }>;
  };
  validation?: {
    required: string[];
    schema?: any;
  };
  retryPolicy?: {
    maxRetries: number;
    backoffStrategy: 'linear' | 'exponential';
    baseDelay: number;
  };
}

export interface AgentReview {
  id: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

// Agent Analytics
export interface AgentAnalytics {
  agentId: string;
  period: 'hour' | 'day' | 'week' | 'month' | 'year';
  data: {
    timestamp: string;
    runs: number;
    successes: number;
    failures: number;
    averageTime: number;
    dataProcessed: number;
  }[];
  summary: {
    totalRuns: number;
    successRate: number;
    averageExecutionTime: number;
    totalDataProcessed: number;
    topErrors: string[];
  };
}
